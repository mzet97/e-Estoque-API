// Load Test - Teste de carga normal
// Objetivo: Verificar performance sob carga normal de usuários

import http from 'k6/http';
import { group, check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';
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

// Configuração específica do load test
const ENVIRONMENT = __ENV.ENVIRONMENT || 'development';
const testConfig = getEnvironmentConfig(ENVIRONMENT);

// Métricas específicas do load test
const loadMetrics = {
  userJourneyDuration: new Trend('load_user_journey_duration'),
  userJourneySuccess: new Rate('load_user_journey_success'),
  concurrentUsers: new Counter('load_concurrent_users'),
  transactionThroughput: new Rate('load_transaction_throughput'),
  apiLatency: new Trend('load_api_latency'),
  errorsByType: new Counter('load_errors_by_type')
};

// Configuração do teste de carga
export let options = {
  scenarios: {
    load_test: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '2m', target: 10 },   // Ramp up para 10 usuários
        { duration: '5m', target: 10 },   // Manter 10 usuários
        { duration: '2m', target: 20 },   // Aumentar para 20 usuários
        { duration: '5m', target: 20 },   // Manter 20 usuários
        { duration: '2m', target: 0 }     // Ramp down
      ],
      tags: { test_type: 'load' }
    }
  },
  thresholds: {
    // Performance thresholds
    'http_req_duration': ['p(95)<1000', 'p(99)<2000'], // 95% < 1s, 99% < 2s
    'http_req_failed': ['rate<0.02'], // < 2% de erro
    'checks': ['rate>0.98'], // > 98% de sucesso
    
    // Métricas específicas do load test
    'load_user_journey_success': ['rate>0.95'], // > 95% de jornadas bem-sucedidas
    'load_api_latency': ['p(95)<800'], // 95% das APIs < 800ms
    'load_transaction_throughput': ['rate>5'] // > 5 transações por segundo
  },
  ext: {
    loadimpact: {
      projectID: 3595341,
      name: 'e-Estoque API - Load Test'
    }
  }
};

// Variáveis globais
let authManager;
let dataGenerator;
let testUsers;
let testData;

/**
 * Setup do load test
 */
export function setup() {
  console.log('⚡ Iniciando Load Test...');
  console.log(`📊 Ambiente: ${ENVIRONMENT}`);
  console.log(`🔗 Base URL: ${testConfig.baseUrl}`);
  console.log(`👥 Usuários máximos: 20`);
  
  // Verificar pré-requisitos
  if (!checkPrerequisites()) {
    throw new Error('❌ Pré-requisitos não atendidos');
  }
  
  // Setup de autenticação
  authManager = new AuthManager(testConfig);
  const authSetup = setupAuth(testConfig);
  if (!authSetup) {
    throw new Error('❌ Setup de autenticação falhou');
  }
  
  // Gerar dados de teste
  dataGenerator = new TestDataGenerator();
  testData = generateLoadTestData();
  
  // Configurar usuários de teste
  testUsers = [
    testConfig.testUsers?.admin || { username: 'admin@eestoque.com', password: 'Admin123!' },
    testConfig.testUsers?.user || { username: 'user@eestoque.com', password: 'User123!' },
    testConfig.testUsers?.manager || { username: 'manager@eestoque.com', password: 'Manager123!' }
  ];
  
  console.log('✅ Setup do load test concluído');
  
  return {
    config: testConfig,
    authManager: authManager,
    testUsers: testUsers,
    testData: testData,
    startTime: Date.now()
  };
}

/**
 * Função principal do load test
 */
export default function(data) {
  // Registrar usuário ativo
  loadMetrics.concurrentUsers.add(1);
  BusinessMetrics.updateActiveUsers(__VU);
  
  // Selecionar usuário aleatório
  const user = randomItem(data.testUsers);
  
  // Executar jornada de usuário
  const journeyStartTime = Date.now();
  const journeySuccess = executeUserJourney(user, data);
  const journeyDuration = Date.now() - journeyStartTime;
  
  // Registrar métricas da jornada
  loadMetrics.userJourneyDuration.add(journeyDuration);
  loadMetrics.userJourneySuccess.add(journeySuccess ? 1 : 0);
  
  BusinessMetrics.recordBusinessTransaction(
    'user_journey', 
    journeyDuration, 
    journeySuccess
  );
  
  // Think time realista
  Utils.randomSleep(2, 5);
}

/**
 * Teardown do load test
 */
export function teardown(data) {
  console.log('🧹 Finalizando load test...');
  
  if (data && data.startTime) {
    const duration = Date.now() - data.startTime;
    console.log(`⏱️  Duração total: ${Utils.formatDuration(duration)}`);
  }
  
  teardownAuth();
  console.log('✅ Load test finalizado');
}

/**
 * Verificar pré-requisitos
 */
function checkPrerequisites() {
  console.log('🔍 Verificando pré-requisitos...');
  
  try {
    // Verificar conectividade
    const healthResponse = http.get(`${testConfig.baseUrl}/health`, { timeout: '10s' });
    
    const healthOk = check(healthResponse, {
      'API está acessível': (r) => r.status === 200,
      'Tempo de resposta aceitável': (r) => r.timings.duration < 5000
    });
    
    if (!healthOk) {
      console.error('❌ API não está acessível ou muito lenta');
      return false;
    }
    
    console.log('✅ Pré-requisitos atendidos');
    return true;
    
  } catch (error) {
    console.error('❌ Erro na verificação de pré-requisitos:', error);
    return false;
  }
}

/**
 * Gerar dados para o load test
 */
function generateLoadTestData() {
  console.log('📝 Gerando dados para load test...');
  
  const data = {
    products: [],
    categories: [],
    customers: [],
    companies: []
  };
  
  // Gerar produtos
  for (let i = 0; i < 100; i++) {
    data.products.push(dataGenerator.generateProduct());
  }
  
  // Gerar categorias
  for (let i = 0; i < 20; i++) {
    data.categories.push(dataGenerator.generateCategory());
  }
  
  // Gerar clientes
  for (let i = 0; i < 50; i++) {
    data.customers.push(dataGenerator.generateCustomer());
  }
  
  // Gerar empresas
  for (let i = 0; i < 10; i++) {
    data.companies.push(dataGenerator.generateCompany());
  }
  
  console.log(`✅ Dados gerados: ${data.products.length} produtos, ${data.categories.length} categorias, ${data.customers.length} clientes, ${data.companies.length} empresas`);
  
  return data;
}

/**
 * Executar jornada completa de usuário
 */
function executeUserJourney(user, data) {
  let journeySuccess = true;
  let token = null;
  
  try {
    // 1. Autenticação
    group('🔐 Autenticação', () => {
      const authResult = performAuthentication(user);
      journeySuccess = journeySuccess && authResult.success;
      token = authResult.token;
    });
    
    if (!token) {
      console.error('❌ Falha na autenticação - interrompendo jornada');
      return false;
    }
    
    // 2. Navegação e consultas
    group('🔍 Navegação e Consultas', () => {
      const browsingSuccess = performBrowsingActivities(token);
      journeySuccess = journeySuccess && browsingSuccess;
    });
    
    // 3. Operações de negócio (baseado no tipo de usuário)
    group('💼 Operações de Negócio', () => {
      const businessSuccess = performBusinessOperations(user, token, data);
      journeySuccess = journeySuccess && businessSuccess;
    });
    
    // 4. Operações de relatório/consulta
    group('📊 Relatórios e Consultas', () => {
      const reportingSuccess = performReportingOperations(token);
      journeySuccess = journeySuccess && reportingSuccess;
    });
    
  } catch (error) {
    console.error('❌ Erro na jornada do usuário:', error);
    BusinessMetrics.recordError('user_journey_error', 'journey');
    loadMetrics.errorsByType.add(1, { error_type: 'journey_error' });
    journeySuccess = false;
  }
  
  return journeySuccess;
}

/**
 * Realizar autenticação
 */
function performAuthentication(user) {
  const startTime = Date.now();
  
  try {
    const authResult = authManager.authenticate(user.username, user.password);
    const duration = Date.now() - startTime;
    
    loadMetrics.apiLatency.add(duration, { endpoint: 'auth' });
    
    const success = check(authResult, {
      'autenticação bem-sucedida': (r) => r.success === true,
      'token válido recebido': (r) => r.token && r.token.length > 0,
      'tempo de auth < 3s': () => duration < 3000
    });
    
    if (!success) {
      BusinessMetrics.recordError('auth_failed', 'auth');
      loadMetrics.errorsByType.add(1, { error_type: 'auth_error' });
    }
    
    return {
      success: success,
      token: authResult.token
    };
    
  } catch (error) {
    const duration = Date.now() - startTime;
    loadMetrics.apiLatency.add(duration, { endpoint: 'auth' });
    BusinessMetrics.recordError('auth_error', 'auth');
    loadMetrics.errorsByType.add(1, { error_type: 'auth_exception' });
    return { success: false, token: null };
  }
}

/**
 * Realizar atividades de navegação
 */
function performBrowsingActivities(token) {
  const headers = authManager.getAuthHeaders(token);
  let allSuccess = true;
  
  // Listar produtos com paginação
  const browsingOperations = [
    { name: 'Produtos', url: `${testConfig.apiUrl}/products?page=1&pageSize=20` },
    { name: 'Categorias', url: `${testConfig.apiUrl}/categories?page=1&pageSize=10` },
    { name: 'Clientes', url: `${testConfig.apiUrl}/customers?page=1&pageSize=15` }
  ];
  
  browsingOperations.forEach(operation => {
    const startTime = Date.now();
    
    try {
      const response = http.get(operation.url, {
        headers: headers,
        timeout: '10s'
      });
      
      const duration = Date.now() - startTime;
      loadMetrics.apiLatency.add(duration, { endpoint: operation.name.toLowerCase() });
      
      const success = ResponseValidator.validateListResponse(response, operation.name);
      allSuccess = allSuccess && success;
      
      if (success) {
        loadMetrics.transactionThroughput.add(1, { operation: 'read' });
      } else {
        loadMetrics.errorsByType.add(1, { error_type: 'read_error' });
      }
      
      // Think time entre operações
      sleep(randomIntBetween(1, 3));
      
    } catch (error) {
      const duration = Date.now() - startTime;
      loadMetrics.apiLatency.add(duration, { endpoint: operation.name.toLowerCase() });
      BusinessMetrics.recordError('browsing_error', operation.name.toLowerCase());
      loadMetrics.errorsByType.add(1, { error_type: 'browsing_exception' });
      allSuccess = false;
    }
  });
  
  return allSuccess;
}

/**
 * Realizar operações de negócio baseadas no usuário
 */
function performBusinessOperations(user, token, data) {
  if (testConfig.testData?.readOnly) {
    console.log('ℹ️  Operações de escrita desabilitadas (modo somente leitura)');
    return performReadOnlyBusinessOperations(token);
  }
  
  const headers = authManager.getAuthHeaders(token);
  let allSuccess = true;
  
  // Operações baseadas no tipo de usuário
  if (user.username.includes('admin')) {
    allSuccess = allSuccess && performAdminOperations(headers, data);
  } else if (user.username.includes('manager')) {
    allSuccess = allSuccess && performManagerOperations(headers, data);
  } else {
    allSuccess = allSuccess && performUserOperations(headers, data);
  }
  
  return allSuccess;
}

/**
 * Operações de administrador
 */
function performAdminOperations(headers, data) {
  let success = true;
  
  // Criar categoria
  try {
    const newCategory = randomItem(data.categories);
    newCategory.name = `Load Test Cat ${Date.now()}`;
    
    const startTime = Date.now();
    const response = http.post(
      `${testConfig.apiUrl}/categories`,
      JSON.stringify(newCategory),
      { headers: headers, timeout: '10s' }
    );
    
    const duration = Date.now() - startTime;
    loadMetrics.apiLatency.add(duration, { endpoint: 'categories_create' });
    
    const createSuccess = ResponseValidator.validateCreateResponse(response, 'Create Category');
    success = success && createSuccess;
    
    if (createSuccess) {
      loadMetrics.transactionThroughput.add(1, { operation: 'create' });
    } else {
      loadMetrics.errorsByType.add(1, { error_type: 'create_error' });
    }
    
    sleep(randomIntBetween(2, 4));
    
  } catch (error) {
    BusinessMetrics.recordError('admin_operation_error', 'categories');
    loadMetrics.errorsByType.add(1, { error_type: 'admin_exception' });
    success = false;
  }
  
  return success;
}

/**
 * Operações de gerente
 */
function performManagerOperations(headers, data) {
  let success = true;
  
  // Criar produto
  try {
    const newProduct = randomItem(data.products);
    newProduct.name = `Load Test Product ${Date.now()}`;
    
    const startTime = Date.now();
    const response = http.post(
      `${testConfig.apiUrl}/products`,
      JSON.stringify(newProduct),
      { headers: headers, timeout: '15s' }
    );
    
    const duration = Date.now() - startTime;
    loadMetrics.apiLatency.add(duration, { endpoint: 'products_create' });
    
    const createSuccess = ResponseValidator.validateCreateResponse(response, 'Create Product');
    success = success && createSuccess;
    
    if (createSuccess) {
      loadMetrics.transactionThroughput.add(1, { operation: 'create' });
    } else {
      loadMetrics.errorsByType.add(1, { error_type: 'create_error' });
    }
    
    sleep(randomIntBetween(3, 5));
    
  } catch (error) {
    BusinessMetrics.recordError('manager_operation_error', 'products');
    loadMetrics.errorsByType.add(1, { error_type: 'manager_exception' });
    success = false;
  }
  
  return success;
}

/**
 * Operações de usuário comum
 */
function performUserOperations(headers, data) {
  let success = true;
  
  // Criar cliente
  try {
    const newCustomer = randomItem(data.customers);
    newCustomer.name = `Load Test Customer ${Date.now()}`;
    newCustomer.email = `loadtest${Date.now()}@example.com`;
    
    const startTime = Date.now();
    const response = http.post(
      `${testConfig.apiUrl}/customers`,
      JSON.stringify(newCustomer),
      { headers: headers, timeout: '10s' }
    );
    
    const duration = Date.now() - startTime;
    loadMetrics.apiLatency.add(duration, { endpoint: 'customers_create' });
    
    const createSuccess = ResponseValidator.validateCreateResponse(response, 'Create Customer');
    success = success && createSuccess;
    
    if (createSuccess) {
      loadMetrics.transactionThroughput.add(1, { operation: 'create' });
    } else {
      loadMetrics.errorsByType.add(1, { error_type: 'create_error' });
    }
    
    sleep(randomIntBetween(2, 4));
    
  } catch (error) {
    BusinessMetrics.recordError('user_operation_error', 'customers');
    loadMetrics.errorsByType.add(1, { error_type: 'user_exception' });
    success = false;
  }
  
  return success;
}

/**
 * Operações somente leitura para modo read-only
 */
function performReadOnlyBusinessOperations(token) {
  const headers = authManager.getAuthHeaders(token);
  let success = true;
  
  // Buscar produto específico
  try {
    const productId = randomIntBetween(1, 100);
    const startTime = Date.now();
    
    const response = http.get(
      `${testConfig.apiUrl}/products/${productId}`,
      { headers: headers, timeout: '5s' }
    );
    
    const duration = Date.now() - startTime;
    loadMetrics.apiLatency.add(duration, { endpoint: 'products_get' });
    
    const getSuccess = check(response, {
      'produto encontrado ou 404': (r) => r.status === 200 || r.status === 404,
      'tempo de resposta < 3s': (r) => r.timings.duration < 3000
    });
    
    success = success && getSuccess;
    
    if (getSuccess) {
      loadMetrics.transactionThroughput.add(1, { operation: 'read' });
    } else {
      loadMetrics.errorsByType.add(1, { error_type: 'read_error' });
    }
    
    sleep(randomIntBetween(1, 2));
    
  } catch (error) {
    BusinessMetrics.recordError('readonly_operation_error', 'products');
    loadMetrics.errorsByType.add(1, { error_type: 'readonly_exception' });
    success = false;
  }
  
  return success;
}

/**
 * Realizar operações de relatório
 */
function performReportingOperations(token) {
  const headers = authManager.getAuthHeaders(token);
  let success = true;
  
  // Consultas de relatório simuladas
  const reportingQueries = [
    `${testConfig.apiUrl}/products?page=1&pageSize=5&sortBy=name`,
    `${testConfig.apiUrl}/categories?page=1&pageSize=5&sortBy=name`,
    `${testConfig.apiUrl}/customers?page=1&pageSize=5&sortBy=name`
  ];
  
  reportingQueries.forEach((query, index) => {
    try {
      const startTime = Date.now();
      const response = http.get(query, {
        headers: headers,
        timeout: '8s'
      });
      
      const duration = Date.now() - startTime;
      loadMetrics.apiLatency.add(duration, { endpoint: 'reporting' });
      
      const querySuccess = check(response, {
        'consulta bem-sucedida': (r) => r.status === 200,
        'tempo de consulta < 5s': (r) => r.timings.duration < 5000
      });
      
      success = success && querySuccess;
      
      if (querySuccess) {
        loadMetrics.transactionThroughput.add(1, { operation: 'query' });
      } else {
        loadMetrics.errorsByType.add(1, { error_type: 'query_error' });
      }
      
      sleep(randomIntBetween(1, 2));
      
    } catch (error) {
      BusinessMetrics.recordError('reporting_error', 'reporting');
      loadMetrics.errorsByType.add(1, { error_type: 'reporting_exception' });
      success = false;
    }
  });
  
  return success;
}

/**
 * Geração de relatório do load test
 */
export function handleSummary(data) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  
  // Adicionar informações específicas do load test
  data.testInfo = {
    testType: 'load',
    environment: ENVIRONMENT,
    timestamp: timestamp,
    maxUsers: 20,
    duration: '16 minutes',
    purpose: 'Verificação de performance sob carga normal de usuários'
  };
  
  return {
    [`reports/${ENVIRONMENT}/load-test-${timestamp}.html`]: htmlReport(data),
    [`reports/${ENVIRONMENT}/load-test-${timestamp}.json`]: JSON.stringify(data, null, 2),
    'stdout': textSummary(data, { indent: ' ', enableColors: true })
  };
}