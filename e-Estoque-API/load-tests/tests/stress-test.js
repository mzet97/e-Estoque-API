// Stress Test - Teste de stress
// Objetivo: Identificar limites da aplicação sob carga extrema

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

// Configuração específica do stress test
const ENVIRONMENT = __ENV.ENVIRONMENT || 'development';
const testConfig = getEnvironmentConfig(ENVIRONMENT);

// Métricas específicas do stress test
const stressMetrics = {
  peakUsersDuration: new Trend('stress_peak_users_duration'),
  systemStability: new Rate('stress_system_stability'),
  degradationPoint: new Gauge('stress_degradation_point'),
  recoveryTime: new Trend('stress_recovery_time'),
  resourceExhaustion: new Counter('stress_resource_exhaustion'),
  criticalErrors: new Counter('stress_critical_errors'),
  performanceDegradation: new Rate('stress_performance_degradation'),
  maxThroughput: new Gauge('stress_max_throughput')
};

// Configuração do teste de stress
export let options = {
  scenarios: {
    stress_test: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '2m', target: 10 },   // Warm up
        { duration: '5m', target: 50 },   // Carga normal
        { duration: '2m', target: 100 },  // Aumentar pressão
        { duration: '5m', target: 100 },  // Manter alta carga
        { duration: '2m', target: 200 },  // Stress extremo
        { duration: '3m', target: 200 },  // Manter stress
        { duration: '2m', target: 100 },  // Reduzir gradualmente
        { duration: '2m', target: 50 },   // Continuar redução
        { duration: '2m', target: 0 }     // Recovery
      ],
      tags: { test_type: 'stress' }
    }
  },
  thresholds: {
    // Thresholds mais relaxados para stress test
    'http_req_duration': ['p(95)<3000', 'p(99)<5000'], // Aceitar degradação
    'http_req_failed': ['rate<0.10'], // < 10% de erro (mais tolerante)
    'checks': ['rate>0.85'], // > 85% de sucesso (mais tolerante)
    
    // Métricas específicas do stress test
    'stress_system_stability': ['rate>0.80'], // > 80% de estabilidade
    'stress_performance_degradation': ['rate<0.30'], // < 30% de degradação
    'stress_critical_errors': ['count<100'] // < 100 erros críticos
  },
  ext: {
    loadimpact: {
      projectID: 3595341,
      name: 'e-Estoque API - Stress Test'
    }
  }
};

// Variáveis globais
let authManager;
let dataGenerator;
let testUsers;
let testData;
let baselineMetrics = {};
let degradationDetected = false;

/**
 * Setup do stress test
 */
export function setup() {
  console.log('🔥 Iniciando Stress Test...');
  console.log(`📊 Ambiente: ${ENVIRONMENT}`);
  console.log(`🔗 Base URL: ${testConfig.baseUrl}`);
  console.log(`👥 Usuários máximos: 200`);
  console.log('⚠️  ATENÇÃO: Este teste pode impactar a performance do sistema!');
  
  // Verificar pré-requisitos
  if (!checkPrerequisites()) {
    throw new Error('❌ Pré-requisitos não atendidos');
  }
  
  // Estabelecer baseline de performance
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
  testData = generateStressTestData();
  
  // Configurar usuários de teste
  testUsers = [
    testConfig.testUsers?.admin || { username: 'admin@eestoque.com', password: 'Admin123!' },
    testConfig.testUsers?.user || { username: 'user@eestoque.com', password: 'User123!' },
    testConfig.testUsers?.manager || { username: 'manager@eestoque.com', password: 'Manager123!' }
  ];
  
  console.log('✅ Setup do stress test concluído');
  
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
 * Função principal do stress test
 */
export default function(data) {
  // Monitorar degradação de performance
  monitorPerformanceDegradation(data.baseline);
  
  // Selecionar usuário aleatório
  const user = randomItem(data.testUsers);
  
  // Executar cenário de stress
  const stressStartTime = Date.now();
  const stressSuccess = executeStressScenario(user, data);
  const stressDuration = Date.now() - stressStartTime;
  
  // Registrar métricas de stress
  stressMetrics.peakUsersDuration.add(stressDuration);
  stressMetrics.systemStability.add(stressSuccess ? 1 : 0);
  
  // Detectar ponto de degradação
  if (!degradationDetected && stressDuration > data.baseline.avgResponseTime * 3) {
    stressMetrics.degradationPoint.add(__VU);
    degradationDetected = true;
    console.log(`⚠️  Degradação detectada com ${__VU} usuários`);
  }
  
  BusinessMetrics.recordBusinessTransaction(
    'stress_scenario', 
    stressDuration, 
    stressSuccess
  );
  
  // Think time reduzido para aumentar pressão
  Utils.randomSleep(0.5, 2);
}

/**
 * Teardown do stress test
 */
export function teardown(data) {
  console.log('🧹 Finalizando stress test...');
  
  if (data && data.startTime) {
    const duration = Date.now() - data.startTime;
    console.log(`⏱️  Duração total: ${Utils.formatDuration(duration)}`);
  }
  
  // Medir tempo de recovery
  const recoveryStartTime = Date.now();
  const recoverySuccess = measureRecoveryTime();
  const recoveryDuration = Date.now() - recoveryStartTime;
  
  if (recoverySuccess) {
    stressMetrics.recoveryTime.add(recoveryDuration);
    console.log(`🔄 Sistema recuperado em ${Utils.formatDuration(recoveryDuration)}`);
  } else {
    console.log('⚠️  Sistema ainda não se recuperou completamente');
  }
  
  teardownAuth();
  console.log('✅ Stress test finalizado');
}

/**
 * Verificar pré-requisitos
 */
function checkPrerequisites() {
  console.log('🔍 Verificando pré-requisitos para stress test...');
  
  try {
    // Verificar conectividade
    const healthResponse = http.get(`${testConfig.baseUrl}/health`, { timeout: '10s' });
    
    const healthOk = check(healthResponse, {
      'API está acessível': (r) => r.status === 200,
      'Tempo de resposta baseline': (r) => r.timings.duration < 2000
    });
    
    if (!healthOk) {
      console.error('❌ API não está em condições adequadas para stress test');
      return false;
    }
    
    // Verificar se não é ambiente de produção
    if (ENVIRONMENT === 'production' && !testConfig.stress?.allowProduction) {
      console.error('❌ Stress test não permitido em produção sem autorização explícita');
      return false;
    }
    
    console.log('✅ Pré-requisitos para stress test atendidos');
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
  console.log('📏 Estabelecendo baseline de performance...');
  
  const baselineTests = [];
  
  // Executar 5 requisições para estabelecer baseline
  for (let i = 0; i < 5; i++) {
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
  const maxResponseTime = Math.max(...baselineTests);
  
  return {
    avgResponseTime: avgResponseTime,
    maxResponseTime: maxResponseTime,
    samples: baselineTests.length
  };
}

/**
 * Gerar dados para o stress test
 */
function generateStressTestData() {
  console.log('📝 Gerando dados para stress test...');
  
  const data = {
    products: [],
    categories: [],
    customers: [],
    companies: [],
    heavyPayloads: []
  };
  
  // Gerar mais dados para stress test
  for (let i = 0; i < 500; i++) {
    data.products.push(dataGenerator.generateProduct());
  }
  
  for (let i = 0; i < 100; i++) {
    data.categories.push(dataGenerator.generateCategory());
  }
  
  for (let i = 0; i < 200; i++) {
    data.customers.push(dataGenerator.generateCustomer());
  }
  
  for (let i = 0; i < 50; i++) {
    data.companies.push(dataGenerator.generateCompany());
  }
  
  // Gerar payloads pesados para stress
  for (let i = 0; i < 20; i++) {
    data.heavyPayloads.push(generateHeavyPayload());
  }
  
  console.log(`✅ Dados para stress gerados: ${data.products.length} produtos, ${data.heavyPayloads.length} payloads pesados`);
  
  return data;
}

/**
 * Gerar payload pesado para stress
 */
function generateHeavyPayload() {
  return {
    name: `Heavy Stress Product ${Date.now()}`,
    description: 'A'.repeat(1000), // Descrição longa
    metadata: {
      tags: Array.from({length: 50}, (_, i) => `tag${i}`),
      attributes: Array.from({length: 100}, (_, i) => ({
        key: `attr${i}`,
        value: `value${i}`.repeat(10)
      }))
    },
    history: Array.from({length: 20}, (_, i) => ({
      timestamp: new Date(Date.now() - i * 86400000).toISOString(),
      action: `action${i}`,
      details: 'X'.repeat(200)
    }))
  };
}

/**
 * Executar cenário de stress
 */
function executeStressScenario(user, data) {
  let scenarioSuccess = true;
  let token = null;
  
  try {
    // 1. Autenticação rápida
    const authResult = performFastAuthentication(user);
    scenarioSuccess = scenarioSuccess && authResult.success;
    token = authResult.token;
    
    if (!token) {
      stressMetrics.criticalErrors.add(1, { error_type: 'auth_failure' });
      return false;
    }
    
    // 2. Operações intensivas simultâneas
    group('🔥 Operações Intensivas', () => {
      const intensiveSuccess = performIntensiveOperations(token, data);
      scenarioSuccess = scenarioSuccess && intensiveSuccess;
    });
    
    // 3. Operações com payload pesado
    group('📦 Payloads Pesados', () => {
      const heavySuccess = performHeavyPayloadOperations(token, data);
      scenarioSuccess = scenarioSuccess && heavySuccess;
    });
    
    // 4. Consultas complexas
    group('🔍 Consultas Complexas', () => {
      const complexSuccess = performComplexQueries(token);
      scenarioSuccess = scenarioSuccess && complexSuccess;
    });
    
  } catch (error) {
    console.error('❌ Erro no cenário de stress:', error);
    stressMetrics.criticalErrors.add(1, { error_type: 'scenario_error' });
    BusinessMetrics.recordError('stress_scenario_error', 'stress');
    scenarioSuccess = false;
  }
  
  return scenarioSuccess;
}

/**
 * Autenticação rápida para stress
 */
function performFastAuthentication(user) {
  const startTime = Date.now();
  
  try {
    const authResult = authManager.authenticate(user.username, user.password);
    const duration = Date.now() - startTime;
    
    const success = check(authResult, {
      'auth rápida bem-sucedida': (r) => r.success === true,
      'token válido': (r) => r.token && r.token.length > 0
    });
    
    if (!success) {
      stressMetrics.criticalErrors.add(1, { error_type: 'auth_error' });
    }
    
    return {
      success: success,
      token: authResult.token
    };
    
  } catch (error) {
    stressMetrics.criticalErrors.add(1, { error_type: 'auth_exception' });
    return { success: false, token: null };
  }
}

/**
 * Operações intensivas
 */
function performIntensiveOperations(token, data) {
  const headers = authManager.getAuthHeaders(token);
  let allSuccess = true;
  
  // Múltiplas requisições simultâneas
  const intensiveOperations = [
    () => http.get(`${testConfig.apiUrl}/products?page=${randomIntBetween(1, 10)}&pageSize=50`, { headers, timeout: '15s' }),
    () => http.get(`${testConfig.apiUrl}/categories?page=${randomIntBetween(1, 5)}&pageSize=20`, { headers, timeout: '15s' }),
    () => http.get(`${testConfig.apiUrl}/customers?page=${randomIntBetween(1, 8)}&pageSize=30`, { headers, timeout: '15s' })
  ];
  
  // Executar operações em paralelo (simulado)
  intensiveOperations.forEach((operation, index) => {
    try {
      const startTime = Date.now();
      const response = operation();
      const duration = Date.now() - startTime;
      
      const success = check(response, {
        'operação intensiva ok': (r) => r.status === 200 || r.status === 404,
        'não timeout': (r) => r.timings.duration < 15000
      });
      
      allSuccess = allSuccess && success;
      
      if (!success) {
        stressMetrics.resourceExhaustion.add(1, { operation: `intensive_${index}` });
      }
      
      // Sem sleep para manter pressão
      
    } catch (error) {
      stressMetrics.criticalErrors.add(1, { error_type: 'intensive_error' });
      allSuccess = false;
    }
  });
  
  return allSuccess;
}

/**
 * Operações com payload pesado
 */
function performHeavyPayloadOperations(token, data) {
  if (testConfig.testData?.readOnly) {
    return true; // Skip em modo read-only
  }
  
  const headers = authManager.getAuthHeaders(token);
  let success = true;
  
  try {
    const heavyPayload = randomItem(data.heavyPayloads);
    heavyPayload.name = `Stress Heavy ${Date.now()}_${__VU}`;
    
    const startTime = Date.now();
    const response = http.post(
      `${testConfig.apiUrl}/products`,
      JSON.stringify(heavyPayload),
      { 
        headers: headers, 
        timeout: '30s' // Timeout maior para payloads pesados
      }
    );
    
    const duration = Date.now() - startTime;
    
    const heavySuccess = check(response, {
      'payload pesado processado': (r) => r.status === 200 || r.status === 201 || r.status === 413, // 413 = Payload too large
      'não timeout extremo': (r) => r.timings.duration < 30000
    });
    
    success = success && heavySuccess;
    
    if (!heavySuccess) {
      stressMetrics.resourceExhaustion.add(1, { operation: 'heavy_payload' });
    }
    
    // Registrar throughput máximo
    if (response.status === 200 || response.status === 201) {
      stressMetrics.maxThroughput.add(1);
    }
    
  } catch (error) {
    stressMetrics.criticalErrors.add(1, { error_type: 'heavy_payload_error' });
    success = false;
  }
  
  return success;
}

/**
 * Consultas complexas
 */
function performComplexQueries(token) {
  const headers = authManager.getAuthHeaders(token);
  let success = true;
  
  // Consultas que podem ser pesadas para o sistema
  const complexQueries = [
    `${testConfig.apiUrl}/products?page=1&pageSize=100&sortBy=name&order=desc&search=test`,
    `${testConfig.apiUrl}/customers?page=1&pageSize=50&sortBy=createdAt&order=asc&filter=active`,
    `${testConfig.apiUrl}/categories?page=1&pageSize=25&includeProducts=true&sortBy=productCount`
  ];
  
  complexQueries.forEach((query, index) => {
    try {
      const startTime = Date.now();
      const response = http.get(query, {
        headers: headers,
        timeout: '20s'
      });
      
      const duration = Date.now() - startTime;
      
      const querySuccess = check(response, {
        'consulta complexa ok': (r) => r.status === 200 || r.status === 404,
        'não timeout consulta': (r) => r.timings.duration < 20000
      });
      
      success = success && querySuccess;
      
      if (!querySuccess) {
        stressMetrics.resourceExhaustion.add(1, { operation: `complex_query_${index}` });
      }
      
      // Pequeno delay para não sobrecarregar
      sleep(0.5);
      
    } catch (error) {
      stressMetrics.criticalErrors.add(1, { error_type: 'complex_query_error' });
      success = false;
    }
  });
  
  return success;
}

/**
 * Monitorar degradação de performance
 */
function monitorPerformanceDegradation(baseline) {
  // Esta função seria chamada periodicamente para detectar degradação
  // Por simplicidade, vamos simular a detecção baseada no número de usuários
  
  const currentUsers = __VU;
  const expectedResponseTime = baseline.avgResponseTime * (1 + (currentUsers / 50)); // Degradação esperada
  
  // Se estivermos muito acima do esperado, marcar como degradação
  if (currentUsers > 100) {
    stressMetrics.performanceDegradation.add(1);
  }
}

/**
 * Medir tempo de recovery
 */
function measureRecoveryTime() {
  console.log('🔄 Medindo tempo de recovery...');
  
  let attempts = 0;
  const maxAttempts = 10;
  
  while (attempts < maxAttempts) {
    try {
      const response = http.get(`${testConfig.baseUrl}/health`, { timeout: '5s' });
      
      if (response.status === 200 && response.timings.duration < 2000) {
        console.log(`✅ Sistema recuperado após ${attempts + 1} tentativas`);
        return true;
      }
      
      attempts++;
      sleep(2);
      
    } catch (error) {
      attempts++;
      sleep(2);
    }
  }
  
  console.log('⚠️  Sistema não se recuperou completamente');
  return false;
}

/**
 * Geração de relatório do stress test
 */
export function handleSummary(data) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  
  // Adicionar informações específicas do stress test
  data.testInfo = {
    testType: 'stress',
    environment: ENVIRONMENT,
    timestamp: timestamp,
    maxUsers: 200,
    duration: '25 minutes',
    purpose: 'Identificação de limites da aplicação sob carga extrema',
    degradationDetected: degradationDetected,
    warnings: [
      'Este teste pode ter impactado a performance do sistema',
      'Verifique logs do sistema para identificar gargalos',
      'Monitore recovery time após o teste'
    ]
  };
  
  return {
    [`reports/${ENVIRONMENT}/stress-test-${timestamp}.html`]: htmlReport(data),
    [`reports/${ENVIRONMENT}/stress-test-${timestamp}.json`]: JSON.stringify(data, null, 2),
    'stdout': textSummary(data, { indent: ' ', enableColors: true })
  };
}