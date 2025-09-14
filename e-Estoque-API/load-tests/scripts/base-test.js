// Script base para testes k6 - e-Estoque-API
import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

// Importar módulos locais
import { AuthManager, setupAuth, teardownAuth } from './auth.js';
import { 
  TestDataGenerator, 
  ResponseValidator, 
  BusinessMetrics, 
  Utils,
  dataGenerator 
} from './utils.js';

// Importar configurações de ambiente
import { getEnvironmentConfig } from '../k6.config.js';

// Métricas customizadas específicas do teste
export const testSpecificMetrics = {
  apiResponseTime: new Trend('api_response_time'),
  errorRate: new Rate('error_rate'),
  successfulRequests: new Counter('successful_requests'),
  failedRequests: new Counter('failed_requests')
};

// Configuração do ambiente (pode ser sobrescrita)
const ENVIRONMENT = __ENV.ENVIRONMENT || 'development';
const config = getEnvironmentConfig(ENVIRONMENT);

// Configuração padrão do teste (pode ser sobrescrita)
export let options = {
  scenarios: {
    default: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 5 },
        { duration: '1m', target: 5 },
        { duration: '30s', target: 0 }
      ]
    }
  },
  thresholds: {
    'http_req_duration': ['p(95)<1000', 'p(99)<2000'],
    'http_req_failed': ['rate<0.05'],
    'checks': ['rate>0.95']
  },
  ext: {
    loadimpact: {
      projectID: 3595341,
      name: 'e-Estoque API Load Test'
    }
  }
};

// Variáveis globais
let authManager;
let testData = {
  users: [],
  products: [],
  categories: [],
  companies: []
};

/**
 * Setup do teste - executado uma vez no início
 */
export function setup() {
  console.log('🚀 Iniciando setup do teste...');
  console.log(`📊 Ambiente: ${ENVIRONMENT}`);
  console.log(`🔗 Base URL: ${config.baseUrl}`);
  
  // Verificar conectividade
  const healthCheck = checkApiHealth();
  if (!healthCheck) {
    throw new Error('❌ API não está acessível');
  }
  
  // Setup de autenticação
  authManager = new AuthManager(config);
  const authSetup = setupAuth(config);
  if (!authSetup) {
    throw new Error('❌ Falha no setup de autenticação');
  }
  
  // Gerar dados de teste
  generateTestData();
  
  console.log('✅ Setup concluído com sucesso');
  
  return {
    config: config,
    testData: testData,
    startTime: Date.now()
  };
}

/**
 * Função principal do teste - executada por cada VU
 */
export default function(data) {
  // Atualizar configuração global
  if (data && data.config) {
    Object.assign(config, data.config);
  }
  
  // Registrar usuário ativo
  BusinessMetrics.updateActiveUsers(1);
  
  // Executar cenários de teste
  group('Health Check', () => {
    performHealthCheck();
  });
  
  group('Authentication', () => {
    performAuthenticationTest();
  });
  
  group('API Operations', () => {
    performApiOperations(data);
  });
  
  // Sleep aleatório entre iterações
  Utils.randomSleep(1, 3);
}

/**
 * Teardown do teste - executado uma vez no final
 */
export function teardown(data) {
  console.log('🧹 Iniciando teardown do teste...');
  
  if (data && data.startTime) {
    const duration = Date.now() - data.startTime;
    console.log(`⏱️  Duração total do teste: ${Utils.formatDuration(duration)}`);
  }
  
  // Cleanup de autenticação
  teardownAuth();
  
  console.log('✅ Teardown concluído');
}

/**
 * Verificar saúde da API
 */
function checkApiHealth() {
  console.log('🔍 Verificando saúde da API...');
  
  try {
    const healthUrl = `${config.baseUrl}/health`;
    const response = http.get(healthUrl, {
      timeout: '10s',
      headers: {
        'User-Agent': 'k6-health-check/1.0.0'
      }
    });
    
    const isHealthy = check(response, {
      'health check status is 200': (r) => r.status === 200,
      'health check response time < 3s': (r) => r.timings.duration < 3000
    });
    
    if (isHealthy) {
      console.log('✅ API está saudável');
    } else {
      console.error('❌ API não está saudável');
    }
    
    return isHealthy;
    
  } catch (error) {
    console.error('❌ Erro ao verificar saúde da API:', error);
    return false;
  }
}

/**
 * Gerar dados de teste
 */
function generateTestData() {
  console.log('📝 Gerando dados de teste...');
  
  const generator = new TestDataGenerator();
  
  // Gerar usuários de teste
  for (let i = 0; i < 10; i++) {
    testData.users.push(generator.generateCustomer());
  }
  
  // Gerar produtos de teste
  for (let i = 0; i < 50; i++) {
    testData.products.push(generator.generateProduct());
  }
  
  // Gerar categorias de teste
  for (let i = 0; i < 10; i++) {
    testData.categories.push(generator.generateCategory());
  }
  
  // Gerar empresas de teste
  for (let i = 0; i < 5; i++) {
    testData.companies.push(generator.generateCompany());
  }
  
  console.log(`✅ Dados gerados: ${testData.users.length} usuários, ${testData.products.length} produtos, ${testData.categories.length} categorias, ${testData.companies.length} empresas`);
}

/**
 * Executar teste de health check
 */
function performHealthCheck() {
  const startTime = Date.now();
  
  try {
    const response = http.get(`${config.baseUrl}/health`, {
      timeout: config.timeouts?.http || '30s'
    });
    
    const duration = Date.now() - startTime;
    testSpecificMetrics.apiResponseTime.add(duration, { endpoint: 'health' });
    
    const success = ResponseValidator.validateApiResponse(response, 200, 'Health Check');
    
    if (success) {
      testSpecificMetrics.successfulRequests.add(1, { endpoint: 'health' });
      BusinessMetrics.recordBusinessTransaction('health_check', duration, true);
    } else {
      testSpecificMetrics.failedRequests.add(1, { endpoint: 'health' });
      BusinessMetrics.recordBusinessTransaction('health_check', duration, false);
    }
    
  } catch (error) {
    const duration = Date.now() - startTime;
    testSpecificMetrics.failedRequests.add(1, { endpoint: 'health' });
    BusinessMetrics.recordError('health_check_error', 'health');
    Utils.log('error', 'Health check failed', { error: error.message });
  }
}

/**
 * Executar teste de autenticação
 */
function performAuthenticationTest() {
  const startTime = Date.now();
  
  try {
    // Usar usuário de teste padrão
    const testUser = config.testUsers?.user || {
      username: 'user@eestoque.com',
      password: 'User123!'
    };
    
    const authResult = authManager.authenticate(testUser.username, testUser.password);
    const duration = Date.now() - startTime;
    
    testSpecificMetrics.apiResponseTime.add(duration, { endpoint: 'auth' });
    
    if (authResult.success) {
      testSpecificMetrics.successfulRequests.add(1, { endpoint: 'auth' });
      BusinessMetrics.recordBusinessTransaction('authentication', duration, true);
      
      check(authResult, {
        'authentication successful': (r) => r.success === true,
        'token received': (r) => r.token && r.token.length > 0,
        'authentication time < 5s': () => duration < 5000
      });
      
    } else {
      testSpecificMetrics.failedRequests.add(1, { endpoint: 'auth' });
      BusinessMetrics.recordBusinessTransaction('authentication', duration, false);
      BusinessMetrics.recordError('auth_failure', 'auth');
      
      Utils.log('error', 'Authentication failed', { 
        username: testUser.username,
        error: authResult.error 
      });
    }
    
  } catch (error) {
    const duration = Date.now() - startTime;
    testSpecificMetrics.failedRequests.add(1, { endpoint: 'auth' });
    BusinessMetrics.recordError('auth_error', 'auth');
    Utils.log('error', 'Authentication error', { error: error.message });
  }
}

/**
 * Executar operações da API
 */
function performApiOperations(data) {
  // Implementação básica - pode ser sobrescrita em testes específicos
  
  group('Products API', () => {
    performProductsTest();
  });
  
  group('Categories API', () => {
    performCategoriesTest();
  });
}

/**
 * Teste da API de produtos
 */
function performProductsTest() {
  const startTime = Date.now();
  
  try {
    const testUser = config.testUsers?.user || {
      username: 'user@eestoque.com',
      password: 'User123!'
    };
    
    const token = authManager.authenticate(testUser.username, testUser.password);
    
    if (!token.success) {
      throw new Error('Falha na autenticação para teste de produtos');
    }
    
    const headers = authManager.getAuthHeaders(token.token);
    const response = http.get(`${config.apiUrl}/products`, {
      headers: headers,
      timeout: config.timeouts?.http || '30s'
    });
    
    const duration = Date.now() - startTime;
    testSpecificMetrics.apiResponseTime.add(duration, { endpoint: 'products' });
    
    const success = ResponseValidator.validateListResponse(response, 'Products API');
    
    if (success) {
      testSpecificMetrics.successfulRequests.add(1, { endpoint: 'products' });
      BusinessMetrics.recordBusinessTransaction('products_list', duration, true);
    } else {
      testSpecificMetrics.failedRequests.add(1, { endpoint: 'products' });
      BusinessMetrics.recordBusinessTransaction('products_list', duration, false);
    }
    
  } catch (error) {
    const duration = Date.now() - startTime;
    testSpecificMetrics.failedRequests.add(1, { endpoint: 'products' });
    BusinessMetrics.recordError('products_error', 'products');
    Utils.log('error', 'Products test failed', { error: error.message });
  }
}

/**
 * Teste da API de categorias
 */
function performCategoriesTest() {
  const startTime = Date.now();
  
  try {
    const testUser = config.testUsers?.user || {
      username: 'user@eestoque.com',
      password: 'User123!'
    };
    
    const token = authManager.authenticate(testUser.username, testUser.password);
    
    if (!token.success) {
      throw new Error('Falha na autenticação para teste de categorias');
    }
    
    const headers = authManager.getAuthHeaders(token.token);
    const response = http.get(`${config.apiUrl}/categories`, {
      headers: headers,
      timeout: config.timeouts?.http || '30s'
    });
    
    const duration = Date.now() - startTime;
    testSpecificMetrics.apiResponseTime.add(duration, { endpoint: 'categories' });
    
    const success = ResponseValidator.validateListResponse(response, 'Categories API');
    
    if (success) {
      testSpecificMetrics.successfulRequests.add(1, { endpoint: 'categories' });
      BusinessMetrics.recordBusinessTransaction('categories_list', duration, true);
    } else {
      testSpecificMetrics.failedRequests.add(1, { endpoint: 'categories' });
      BusinessMetrics.recordBusinessTransaction('categories_list', duration, false);
    }
    
  } catch (error) {
    const duration = Date.now() - startTime;
    testSpecificMetrics.failedRequests.add(1, { endpoint: 'categories' });
    BusinessMetrics.recordError('categories_error', 'categories');
    Utils.log('error', 'Categories test failed', { error: error.message });
  }
}

/**
 * Geração de relatório customizado
 */
export function handleSummary(data) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  
  return {
    [`reports/${ENVIRONMENT}/summary-${timestamp}.html`]: htmlReport(data),
    [`reports/${ENVIRONMENT}/summary-${timestamp}.json`]: JSON.stringify(data, null, 2),
    'stdout': textSummary(data, { indent: ' ', enableColors: true })
  };
}

// Exportar configurações e funções para reutilização
export {
  config,
  authManager,
  testData,
  AuthManager,
  TestDataGenerator,
  ResponseValidator,
  BusinessMetrics,
  Utils
};