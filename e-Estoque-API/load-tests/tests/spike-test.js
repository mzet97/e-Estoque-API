// Spike Test - Teste de picos de tráfego
// Objetivo: Verificar comportamento da aplicação durante picos súbitos de tráfego

import http from 'k6/http';
import { group, check, sleep } from 'k6';
import { Rate, Trend, Counter, Gauge } from 'k6/metrics';
import { randomIntBetween, randomItem } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

// Importar módulos base
import { 
  AuthManager,
  TestDataGenerator,
  ResponseValidator,
  BusinessMetrics,
  Utils
} from '../scripts/base-test.js';
import { setupAuth, teardownAuth } from '../scripts/auth.js';
import { getEnvironmentConfig } from '../k6.config.js';

// Configuração específica do spike test
const ENVIRONMENT = __ENV.ENVIRONMENT || 'development';
const testConfig = getEnvironmentConfig(ENVIRONMENT);

// Métricas específicas do spike test
const spikeMetrics = {
  spikeResponseTime: new Trend('spike_response_time'),
  spikeRecoveryTime: new Trend('spike_recovery_time'),
  spikeStability: new Rate('spike_stability'),
  peakConcurrency: new Gauge('spike_peak_concurrency'),
  spikeErrors: new Counter('spike_errors'),
  autoScalingResponse: new Trend('spike_autoscaling_response'),
  queueingTime: new Trend('spike_queueing_time'),
  circuitBreakerTrips: new Counter('spike_circuit_breaker_trips')
};

// Configuração do teste de spike
export let options = {
  scenarios: {
    spike_test: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 5 },    // Baseline normal
        { duration: '30s', target: 5 },   // Manter baseline
        { duration: '30s', target: 100 }, // SPIKE! Aumento súbito
        { duration: '2m', target: 100 },  // Manter pico
        { duration: '30s', target: 5 },   // Queda súbita
        { duration: '1m', target: 5 },    // Recovery
        { duration: '30s', target: 0 }    // Finalizar
      ],
      tags: { test_type: 'spike' }
    }
  },
  thresholds: {
    // Thresholds específicos para spike test
    'http_req_duration': ['p(95)<2000', 'p(99)<5000'], // Tolerante a picos
    'http_req_failed': ['rate<0.05'], // < 5% de erro durante picos
    'checks': ['rate>0.90'], // > 90% de sucesso
    
    // Métricas específicas do spike test
    'spike_stability': ['rate>0.85'], // > 85% de estabilidade durante picos
    'spike_response_time': ['p(95)<3000'], // 95% < 3s durante picos
    'spike_errors': ['count<50'], // < 50 erros durante picos
    'spike_recovery_time': ['p(95)<5000'] // Recovery < 5s
  },
  ext: {
    loadimpact: {
      projectID: 3595341,
      name: 'e-Estoque API - Spike Test'
    }
  }
};

// Variáveis globais
let authManager;
let dataGenerator;
let testUsers;
let testData;
let spikePhase = 'baseline';
let spikeStartTime = null;
let baselineMetrics = {};

/**
 * Setup do spike test
 */
export function setup() {
  console.log('⚡ Iniciando Spike Test...');
  console.log(`📊 Ambiente: ${ENVIRONMENT}`);
  console.log(`🔗 Base URL: ${testConfig.baseUrl}`);
  console.log(`📈 Pico máximo: 100 usuários`);
  console.log('🎯 Objetivo: Testar comportamento durante picos súbitos de tráfego');
  
  // Verificar pré-requisitos
  if (!checkPrerequisites()) {
    throw new Error('❌ Pré-requisitos não atendidos');
  }
  
  // Estabelecer baseline
  baselineMetrics = establishBaseline();
  console.log('📏 Baseline estabelecido:', JSON.stringify(baselineMetrics, null, 2));
  
  // Setup de autenticação
  authManager = new AuthManager(testConfig);
  const authSetup = setupAuth(testConfig);
  if (!authSetup) {
    throw new Error('❌ Setup de autenticação falhou');
  }
  
  // Gerar dados de teste
  dataGenerator = new TestDataGenerator();
  testData = generateSpikeTestData();
  
  // Configurar usuários de teste
  testUsers = [
    testConfig.testUsers?.admin || { username: 'admin@eestoque.com', password: 'Admin123!' },
    testConfig.testUsers?.user || { username: 'user@eestoque.com', password: 'User123!' },
    testConfig.testUsers?.manager || { username: 'manager@eestoque.com', password: 'Manager123!' }
  ];
  
  console.log('✅ Setup do spike test concluído');
  
  return {
    config: testConfig,
    authManager: authManager,
    testUsers: testUsers,
    testData: testData,
    baseline: baselineMetrics,
    startTime: Date.now()
  };
}

/**
 * Função principal do spike test
 */
export default function(data) {
  // Detectar fase do spike
  const currentPhase = detectSpikePhase();
  if (currentPhase !== spikePhase) {
    console.log(`🔄 Mudança de fase: ${spikePhase} -> ${currentPhase}`);
    spikePhase = currentPhase;
    
    if (currentPhase === 'spike') {
      spikeStartTime = Date.now();
      spikeMetrics.peakConcurrency.add(__VU);
      console.log(`📈 SPIKE INICIADO! ${__VU} usuários simultâneos`);
    }
  }
  
  // Selecionar usuário aleatório
  const user = randomItem(data.testUsers);
  
  // Executar cenário baseado na fase
  const scenarioStartTime = Date.now();
  let scenarioSuccess = false;
  
  switch (spikePhase) {
    case 'baseline':
      scenarioSuccess = executeBaselineScenario(user, data);
      break;
    case 'spike':
      scenarioSuccess = executeSpikeScenario(user, data);
      break;
    case 'recovery':
      scenarioSuccess = executeRecoveryScenario(user, data);
      break;
    default:
      scenarioSuccess = executeBaselineScenario(user, data);
  }
  
  const scenarioDuration = Date.now() - scenarioStartTime;
  
  // Registrar métricas específicas da fase
  if (spikePhase === 'spike') {
    spikeMetrics.spikeResponseTime.add(scenarioDuration);
    spikeMetrics.spikeStability.add(scenarioSuccess ? 1 : 0);
  } else if (spikePhase === 'recovery') {
    spikeMetrics.spikeRecoveryTime.add(scenarioDuration);
  }
  
  BusinessMetrics.recordBusinessTransaction(
    `spike_${spikePhase}`, 
    scenarioDuration, 
    scenarioSuccess
  );
  
  // Think time baseado na fase
  const thinkTime = spikePhase === 'spike' ? [0.1, 1] : [1, 3];
  Utils.randomSleep(thinkTime[0], thinkTime[1]);
}

/**
 * Teardown do spike test
 */
export function teardown(data) {
  console.log('🧹 Finalizando spike test...');
  
  if (data && data.startTime) {
    const duration = Date.now() - data.startTime;
    console.log(`⏱️  Duração total: ${Utils.formatDuration(duration)}`);
  }
  
  if (spikeStartTime) {
    const spikeDuration = Date.now() - spikeStartTime;
    console.log(`📈 Duração do pico: ${Utils.formatDuration(spikeDuration)}`);
  }
  
  // Verificar recovery final
  const finalRecoverySuccess = verifyFinalRecovery(data.baseline);
  if (finalRecoverySuccess) {
    console.log('✅ Sistema se recuperou completamente do spike');
  } else {
    console.log('⚠️  Sistema ainda apresenta sinais de impacto do spike');
  }
  
  teardownAuth();
  console.log('✅ Spike test finalizado');
}

/**
 * Verificar pré-requisitos
 */
function checkPrerequisites() {
  console.log('🔍 Verificando pré-requisitos para spike test...');
  
  try {
    // Verificar conectividade
    const healthResponse = http.get(`${testConfig.baseUrl}/health`, { timeout: '10s' });
    
    const healthOk = check(healthResponse, {
      'API está acessível': (r) => r.status === 200,
      'Tempo de resposta baseline': (r) => r.timings.duration < 2000
    });
    
    if (!healthOk) {
      console.error('❌ API não está em condições adequadas para spike test');
      return false;
    }
    
    console.log('✅ Pré-requisitos para spike test atendidos');
    return true;
    
  } catch (error) {
    console.error('❌ Erro na verificação de pré-requisitos:', error);
    return false;
  }
}

/**
 * Estabelecer baseline de performance
 */
function establishBaseline() {
  console.log('📏 Estabelecendo baseline para spike test...');
  
  const baselineTests = [];
  
  // Executar 3 requisições para baseline rápido
  for (let i = 0; i < 3; i++) {
    const startTime = Date.now();
    const response = http.get(`${testConfig.baseUrl}/health`, { timeout: '5s' });
    const duration = Date.now() - startTime;
    
    if (response.status === 200) {
      baselineTests.push(duration);
    }
    
    sleep(1);
  }
  
  if (baselineTests.length === 0) {
    throw new Error('❌ Não foi possível estabelecer baseline');
  }
  
  const avgResponseTime = baselineTests.reduce((a, b) => a + b, 0) / baselineTests.length;
  
  return {
    avgResponseTime: avgResponseTime,
    samples: baselineTests.length
  };
}

/**
 * Gerar dados para o spike test
 */
function generateSpikeTestData() {
  console.log('📝 Gerando dados para spike test...');
  
  const data = {
    products: [],
    categories: [],
    customers: [],
    quickOperations: []
  };
  
  // Gerar dados otimizados para spike test
  for (let i = 0; i < 200; i++) {
    data.products.push(dataGenerator.generateProduct());
  }
  
  for (let i = 0; i < 50; i++) {
    data.categories.push(dataGenerator.generateCategory());
  }
  
  for (let i = 0; i < 100; i++) {
    data.customers.push(dataGenerator.generateCustomer());
  }
  
  // Operações rápidas para spike
  data.quickOperations = [
    { type: 'read', endpoint: 'products', params: '?page=1&pageSize=10' },
    { type: 'read', endpoint: 'categories', params: '?page=1&pageSize=5' },
    { type: 'read', endpoint: 'customers', params: '?page=1&pageSize=8' }
  ];
  
  console.log(`✅ Dados para spike gerados: ${data.products.length} produtos, ${data.quickOperations.length} operações rápidas`);
  
  return data;
}

/**
 * Detectar fase do spike baseado no número de usuários
 */
function detectSpikePhase() {
  const currentUsers = __VU;
  
  if (currentUsers >= 80) {
    return 'spike';
  } else if (currentUsers <= 10 && spikePhase === 'spike') {
    return 'recovery';
  } else if (currentUsers <= 10) {
    return 'baseline';
  } else {
    return 'transition';
  }
}

/**
 * Executar cenário baseline
 */
function executeBaselineScenario(user, data) {
  let success = true;
  let token = null;
  
  try {
    // Autenticação normal
    const authResult = performAuthentication(user);
    success = success && authResult.success;
    token = authResult.token;
    
    if (!token) {
      return false;
    }
    
    // Operações normais
    group('📊 Operações Baseline', () => {
      const baselineSuccess = performBaselineOperations(token, data);
      success = success && baselineSuccess;
    });
    
  } catch (error) {
    console.error('❌ Erro no cenário baseline:', error);
    BusinessMetrics.recordError('baseline_scenario_error', 'baseline');
    success = false;
  }
  
  return success;
}

/**
 * Executar cenário de spike
 */
function executeSpikeScenario(user, data) {
  let success = true;
  let token = null;
  
  try {
    // Autenticação rápida durante spike
    const authResult = performFastAuthentication(user);
    success = success && authResult.success;
    token = authResult.token;
    
    if (!token) {
      spikeMetrics.spikeErrors.add(1, { error_type: 'auth_failure' });
      return false;
    }
    
    // Operações otimizadas para spike
    group('⚡ Operações Spike', () => {
      const spikeSuccess = performSpikeOperations(token, data);
      success = success && spikeSuccess;
    });
    
    // Detectar circuit breaker
    if (!success) {
      spikeMetrics.circuitBreakerTrips.add(1);
    }
    
  } catch (error) {
    console.error('❌ Erro no cenário spike:', error);
    spikeMetrics.spikeErrors.add(1, { error_type: 'scenario_error' });
    BusinessMetrics.recordError('spike_scenario_error', 'spike');
    success = false;
  }
  
  return success;
}

/**
 * Executar cenário de recovery
 */
function executeRecoveryScenario(user, data) {
  let success = true;
  let token = null;
  
  try {
    // Autenticação de recovery
    const authResult = performAuthentication(user);
    success = success && authResult.success;
    token = authResult.token;
    
    if (!token) {
      return false;
    }
    
    // Operações de verificação de recovery
    group('🔄 Operações Recovery', () => {
      const recoverySuccess = performRecoveryOperations(token, data);
      success = success && recoverySuccess;
    });
    
  } catch (error) {
    console.error('❌ Erro no cenário recovery:', error);
    BusinessMetrics.recordError('recovery_scenario_error', 'recovery');
    success = false;
  }
  
  return success;
}

/**
 * Autenticação normal
 */
function performAuthentication(user) {
  const startTime = Date.now();
  
  try {
    const authResult = authManager.authenticate(user.username, user.password);
    const duration = Date.now() - startTime;
    
    const success = check(authResult, {
      'autenticação bem-sucedida': (r) => r.success === true,
      'token válido': (r) => r.token && r.token.length > 0,
      'tempo auth aceitável': () => duration < 5000
    });
    
    return {
      success: success,
      token: authResult.token
    };
    
  } catch (error) {
    return { success: false, token: null };
  }
}

/**
 * Autenticação rápida para spike
 */
function performFastAuthentication(user) {
  const startTime = Date.now();
  
  try {
    const authResult = authManager.authenticate(user.username, user.password);
    const duration = Date.now() - startTime;
    
    // Durante spike, aceitar tempos maiores
    const success = check(authResult, {
      'auth spike ok': (r) => r.success === true,
      'token spike válido': (r) => r.token && r.token.length > 0
    });
    
    if (duration > 3000) {
      spikeMetrics.queueingTime.add(duration - 1000); // Assumir 1s como tempo normal
    }
    
    return {
      success: success,
      token: authResult.token
    };
    
  } catch (error) {
    spikeMetrics.spikeErrors.add(1, { error_type: 'auth_exception' });
    return { success: false, token: null };
  }
}

/**
 * Operações baseline
 */
function performBaselineOperations(token, data) {
  const headers = authManager.getAuthHeaders(token);
  let success = true;
  
  // Operações normais de leitura
  const operation = randomItem(data.quickOperations);
  
  try {
    const startTime = Date.now();
    const response = http.get(
      `${testConfig.apiUrl}/${operation.endpoint}${operation.params}`,
      { headers: headers, timeout: '10s' }
    );
    
    const duration = Date.now() - startTime;
    
    const opSuccess = ResponseValidator.validateListResponse(response, operation.endpoint);
    success = success && opSuccess;
    
    sleep(randomIntBetween(1, 2));
    
  } catch (error) {
    BusinessMetrics.recordError('baseline_operation_error', 'baseline');
    success = false;
  }
  
  return success;
}

/**
 * Operações durante spike
 */
function performSpikeOperations(token, data) {
  const headers = authManager.getAuthHeaders(token);
  let success = true;
  
  // Operações mais simples e rápidas durante spike
  const quickOp = randomItem(data.quickOperations);
  
  try {
    const startTime = Date.now();
    const response = http.get(
      `${testConfig.apiUrl}/${quickOp.endpoint}${quickOp.params}`,
      { 
        headers: headers, 
        timeout: '15s' // Timeout maior durante spike
      }
    );
    
    const duration = Date.now() - startTime;
    
    // Critérios mais tolerantes durante spike
    const spikeSuccess = check(response, {
      'spike operation ok': (r) => r.status === 200 || r.status === 429 || r.status === 503,
      'não timeout spike': (r) => r.timings.duration < 15000
    });
    
    success = success && spikeSuccess;
    
    // Detectar throttling/rate limiting
    if (response.status === 429) {
      spikeMetrics.queueingTime.add(duration);
      console.log('⏳ Rate limiting detectado');
    }
    
    // Detectar sobrecarga do sistema
    if (response.status === 503) {
      spikeMetrics.spikeErrors.add(1, { error_type: 'service_unavailable' });
      console.log('🚫 Serviço indisponível durante spike');
    }
    
    // Sem sleep para manter pressão do spike
    
  } catch (error) {
    spikeMetrics.spikeErrors.add(1, { error_type: 'spike_operation_error' });
    success = false;
  }
  
  return success;
}

/**
 * Operações de recovery
 */
function performRecoveryOperations(token, data) {
  const headers = authManager.getAuthHeaders(token);
  let success = true;
  
  // Verificar se sistema está se recuperando
  const healthCheck = randomItem(data.quickOperations);
  
  try {
    const startTime = Date.now();
    const response = http.get(
      `${testConfig.apiUrl}/${healthCheck.endpoint}${healthCheck.params}`,
      { headers: headers, timeout: '8s' }
    );
    
    const duration = Date.now() - startTime;
    
    const recoverySuccess = check(response, {
      'recovery operation ok': (r) => r.status === 200,
      'tempo recovery normal': (r) => r.timings.duration < 3000
    });
    
    success = success && recoverySuccess;
    
    // Medir tempo de recovery
    if (recoverySuccess && duration < 2000) {
      spikeMetrics.spikeRecoveryTime.add(duration);
    }
    
    sleep(randomIntBetween(1, 3));
    
  } catch (error) {
    BusinessMetrics.recordError('recovery_operation_error', 'recovery');
    success = false;
  }
  
  return success;
}

/**
 * Verificar recovery final
 */
function verifyFinalRecovery(baseline) {
  console.log('🔍 Verificando recovery final...');
  
  try {
    const startTime = Date.now();
    const response = http.get(`${testConfig.baseUrl}/health`, { timeout: '5s' });
    const duration = Date.now() - startTime;
    
    const recoveryOk = check(response, {
      'sistema acessível': (r) => r.status === 200,
      'tempo próximo ao baseline': () => duration <= baseline.avgResponseTime * 1.5
    });
    
    if (recoveryOk) {
      console.log(`✅ Recovery verificado: ${duration}ms (baseline: ${baseline.avgResponseTime}ms)`);
    } else {
      console.log(`⚠️  Recovery incompleto: ${duration}ms (baseline: ${baseline.avgResponseTime}ms)`);
    }
    
    return recoveryOk;
    
  } catch (error) {
    console.error('❌ Erro na verificação de recovery:', error);
    return false;
  }
}

/**
 * Geração de relatório do spike test
 */
export function handleSummary(data) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  
  // Adicionar informações específicas do spike test
  data.testInfo = {
    testType: 'spike',
    environment: ENVIRONMENT,
    timestamp: timestamp,
    peakUsers: 100,
    spikeDuration: '2.5 minutes',
    totalDuration: '6 minutes',
    purpose: 'Verificação de comportamento durante picos súbitos de tráfego',
    phases: {
      baseline: '1.5 minutes',
      spike: '2.5 minutes', 
      recovery: '2 minutes'
    },
    insights: [
      'Monitore auto-scaling durante picos',
      'Verifique circuit breakers e rate limiting',
      'Analise tempo de recovery pós-spike',
      'Identifique gargalos de infraestrutura'
    ]
  };
  
  return {
    [`reports/${ENVIRONMENT}/spike-test-${timestamp}.html`]: htmlReport(data),
    [`reports/${ENVIRONMENT}/spike-test-${timestamp}.json`]: JSON.stringify(data, null, 2),
    'stdout': textSummary(data, { indent: ' ', enableColors: true })
  };
}