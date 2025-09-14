// Smoke Test - Teste básico de funcionalidade
// Objetivo: Verificar se a aplicação está funcionando com carga mínima

import { group, check } from 'k6';
import { Rate, Trend } from 'k6/metrics';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

// Importar módulos base
import { 
  config,
  AuthManager,
  TestDataGenerator,
  ResponseValidator,
  BusinessMetrics,
  Utils
} from '../scripts/base-test.js';
import { setupAuth, teardownAuth } from '../scripts/auth.js';
import { getEnvironmentConfig } from '../k6.config.js';

// Configuração específica do smoke test
const ENVIRONMENT = __ENV.ENVIRONMENT || 'development';
const testConfig = getEnvironmentConfig(ENVIRONMENT);

// Métricas específicas do smoke test
const smokeMetrics = {
  criticalPathDuration: new Trend('smoke_critical_path_duration'),
  criticalPathSuccess: new Rate('smoke_critical_path_success'),
  endpointAvailability: new Rate('smoke_endpoint_availability')
};

// Configuração do teste
export let options = {
  scenarios: {
    smoke_test: {
      executor: 'constant-vus',
      vus: 1,
      duration: '1m',
      tags: { test_type: 'smoke' }
    }
  },
  thresholds: {
    // Thresholds relaxados para smoke test
    'http_req_duration': ['p(95)<3000'], // 3 segundos para 95%
    'http_req_failed': ['rate<0.1'], // 10% de erro máximo
    'checks': ['rate>0.9'], // 90% de sucesso mínimo
    'smoke_critical_path_success': ['rate>0.95'], // 95% de sucesso no caminho crítico
    'smoke_endpoint_availability': ['rate>0.9'] // 90% de disponibilidade dos endpoints
  },
  ext: {
    loadimpact: {
      projectID: 3595341,
      name: 'e-Estoque API - Smoke Test'
    }
  }
};

// Variáveis globais
let authManager;
let testUser;

/**
 * Setup do smoke test
 */
export function setup() {
  console.log('🔥 Iniciando Smoke Test...');
  console.log(`📊 Ambiente: ${ENVIRONMENT}`);
  console.log(`🔗 Base URL: ${testConfig.baseUrl}`);
  
  // Verificar conectividade básica
  const healthCheck = checkBasicConnectivity();
  if (!healthCheck) {
    throw new Error('❌ Conectividade básica falhou');
  }
  
  // Setup de autenticação
  authManager = new AuthManager(testConfig);
  const authSetup = setupAuth(testConfig);
  if (!authSetup) {
    throw new Error('❌ Setup de autenticação falhou');
  }
  
  // Configurar usuário de teste
  testUser = testConfig.testUsers?.user || {
    username: 'user@eestoque.com',
    password: 'User123!'
  };
  
  console.log('✅ Setup do smoke test concluído');
  
  return {
    config: testConfig,
    authManager: authManager,
    testUser: testUser,
    startTime: Date.now()
  };
}

/**
 * Função principal do smoke test
 */
export default function(data) {
  const startTime = Date.now();
  
  // Teste do caminho crítico da aplicação
  group('🔥 Smoke Test - Caminho Crítico', () => {
    const criticalPathSuccess = executeCriticalPath(data);
    const duration = Date.now() - startTime;
    
    smokeMetrics.criticalPathDuration.add(duration);
    smokeMetrics.criticalPathSuccess.add(criticalPathSuccess ? 1 : 0);
    
    BusinessMetrics.recordBusinessTransaction('smoke_critical_path', duration, criticalPathSuccess);
  });
  
  // Teste de disponibilidade dos endpoints principais
  group('🔍 Verificação de Endpoints', () => {
    checkEndpointsAvailability(data);
  });
  
  // Sleep mínimo
  Utils.randomSleep(0.5, 1);
}

/**
 * Teardown do smoke test
 */
export function teardown(data) {
  console.log('🧹 Finalizando smoke test...');
  
  if (data && data.startTime) {
    const duration = Date.now() - data.startTime;
    console.log(`⏱️  Duração total: ${Utils.formatDuration(duration)}`);
  }
  
  teardownAuth();
  console.log('✅ Smoke test finalizado');
}

/**
 * Verificar conectividade básica
 */
function checkBasicConnectivity() {
  console.log('🔍 Verificando conectividade básica...');
  
  try {
    const response = http.get(`${testConfig.baseUrl}/health`, {
      timeout: '10s'
    });
    
    const isConnected = check(response, {
      'servidor está acessível': (r) => r.status !== 0,
      'resposta em tempo hábil': (r) => r.timings.duration < 10000
    });
    
    if (isConnected) {
      console.log('✅ Conectividade básica OK');
    } else {
      console.error('❌ Falha na conectividade básica');
    }
    
    return isConnected;
    
  } catch (error) {
    console.error('❌ Erro na verificação de conectividade:', error);
    return false;
  }
}

/**
 * Executar caminho crítico da aplicação
 */
function executeCriticalPath(data) {
  let success = true;
  
  try {
    // 1. Health Check
    group('Health Check', () => {
      const healthSuccess = performHealthCheck();
      success = success && healthSuccess;
    });
    
    // 2. Autenticação
    let token = null;
    group('Autenticação', () => {
      const authResult = performAuthentication(data.testUser);
      success = success && authResult.success;
      token = authResult.token;
    });
    
    if (!token) {
      console.error('❌ Falha na autenticação - interrompendo caminho crítico');
      return false;
    }
    
    // 3. Operações básicas de leitura
    group('Operações de Leitura', () => {
      const readSuccess = performBasicReadOperations(token);
      success = success && readSuccess;
    });
    
    // 4. Teste de operação básica (se habilitado)
    if (!testConfig.testData?.readOnly) {
      group('Operação Básica', () => {
        const writeSuccess = performBasicWriteOperation(token);
        success = success && writeSuccess;
      });
    }
    
  } catch (error) {
    console.error('❌ Erro no caminho crítico:', error);
    BusinessMetrics.recordError('critical_path_error', 'smoke');
    success = false;
  }
  
  return success;
}

/**
 * Verificar health check
 */
function performHealthCheck() {
  try {
    const response = http.get(`${testConfig.baseUrl}/health`, {
      timeout: '5s'
    });
    
    const success = check(response, {
      'health check status 200': (r) => r.status === 200,
      'health check tempo < 3s': (r) => r.timings.duration < 3000
    });
    
    if (!success) {
      BusinessMetrics.recordError('health_check_failed', 'health');
    }
    
    return success;
    
  } catch (error) {
    console.error('❌ Erro no health check:', error);
    BusinessMetrics.recordError('health_check_error', 'health');
    return false;
  }
}

/**
 * Realizar autenticação
 */
function performAuthentication(user) {
  try {
    const authResult = authManager.authenticate(user.username, user.password);
    
    const success = check(authResult, {
      'autenticação bem-sucedida': (r) => r.success === true,
      'token recebido': (r) => r.token && r.token.length > 0
    });
    
    if (!success) {
      BusinessMetrics.recordError('auth_failed', 'auth');
      console.error('❌ Falha na autenticação:', authResult.error);
    }
    
    return {
      success: success,
      token: authResult.token
    };
    
  } catch (error) {
    console.error('❌ Erro na autenticação:', error);
    BusinessMetrics.recordError('auth_error', 'auth');
    return { success: false, token: null };
  }
}

/**
 * Realizar operações básicas de leitura
 */
function performBasicReadOperations(token) {
  const headers = authManager.getAuthHeaders(token);
  let allSuccess = true;
  
  // Teste de listagem de produtos
  try {
    const productsResponse = http.get(`${testConfig.apiUrl}/products`, {
      headers: headers,
      timeout: '10s'
    });
    
    const productsSuccess = check(productsResponse, {
      'produtos - status 200': (r) => r.status === 200,
      'produtos - tempo < 5s': (r) => r.timings.duration < 5000,
      'produtos - resposta válida': (r) => {
        try {
          const data = JSON.parse(r.body);
          return data.data !== undefined;
        } catch (e) {
          return false;
        }
      }
    });
    
    allSuccess = allSuccess && productsSuccess;
    
    if (!productsSuccess) {
      BusinessMetrics.recordError('products_read_failed', 'products');
    }
    
  } catch (error) {
    console.error('❌ Erro ao listar produtos:', error);
    BusinessMetrics.recordError('products_read_error', 'products');
    allSuccess = false;
  }
  
  // Teste de listagem de categorias
  try {
    const categoriesResponse = http.get(`${testConfig.apiUrl}/categories`, {
      headers: headers,
      timeout: '10s'
    });
    
    const categoriesSuccess = check(categoriesResponse, {
      'categorias - status 200': (r) => r.status === 200,
      'categorias - tempo < 5s': (r) => r.timings.duration < 5000,
      'categorias - resposta válida': (r) => {
        try {
          const data = JSON.parse(r.body);
          return data.data !== undefined;
        } catch (e) {
          return false;
        }
      }
    });
    
    allSuccess = allSuccess && categoriesSuccess;
    
    if (!categoriesSuccess) {
      BusinessMetrics.recordError('categories_read_failed', 'categories');
    }
    
  } catch (error) {
    console.error('❌ Erro ao listar categorias:', error);
    BusinessMetrics.recordError('categories_read_error', 'categories');
    allSuccess = false;
  }
  
  return allSuccess;
}

/**
 * Realizar operação básica de escrita (apenas se permitido)
 */
function performBasicWriteOperation(token) {
  if (testConfig.testData?.readOnly) {
    console.log('ℹ️  Operações de escrita desabilitadas (modo somente leitura)');
    return true;
  }
  
  const headers = authManager.getAuthHeaders(token);
  
  try {
    // Criar uma categoria de teste simples
    const testCategory = {
      name: `Smoke Test Category ${Date.now()}`,
      description: 'Categoria criada durante smoke test',
      isActive: true
    };
    
    const response = http.post(
      `${testConfig.apiUrl}/categories`,
      JSON.stringify(testCategory),
      {
        headers: headers,
        timeout: '10s'
      }
    );
    
    const success = check(response, {
      'criação categoria - status 201': (r) => r.status === 201,
      'criação categoria - tempo < 5s': (r) => r.timings.duration < 5000,
      'criação categoria - ID retornado': (r) => {
        try {
          const data = JSON.parse(r.body);
          return data.id !== undefined && data.id > 0;
        } catch (e) {
          return false;
        }
      }
    });
    
    if (!success) {
      BusinessMetrics.recordError('category_create_failed', 'categories');
      console.error('❌ Falha ao criar categoria de teste');
    }
    
    return success;
    
  } catch (error) {
    console.error('❌ Erro na operação de escrita:', error);
    BusinessMetrics.recordError('write_operation_error', 'categories');
    return false;
  }
}

/**
 * Verificar disponibilidade dos endpoints principais
 */
function checkEndpointsAvailability(data) {
  const endpoints = [
    { name: 'Health', url: `${testConfig.baseUrl}/health`, auth: false },
    { name: 'Products', url: `${testConfig.apiUrl}/products`, auth: true },
    { name: 'Categories', url: `${testConfig.apiUrl}/categories`, auth: true },
    { name: 'Customers', url: `${testConfig.apiUrl}/customers`, auth: true }
  ];
  
  let token = null;
  if (endpoints.some(e => e.auth)) {
    const authResult = authManager.authenticate(data.testUser.username, data.testUser.password);
    token = authResult.success ? authResult.token : null;
  }
  
  endpoints.forEach(endpoint => {
    try {
      const headers = endpoint.auth && token ? 
        authManager.getAuthHeaders(token) : 
        { 'Accept': 'application/json' };
      
      const response = http.get(endpoint.url, {
        headers: headers,
        timeout: '5s'
      });
      
      const available = check(response, {
        [`${endpoint.name} disponível`]: (r) => r.status < 500,
        [`${endpoint.name} responde rápido`]: (r) => r.timings.duration < 3000
      });
      
      smokeMetrics.endpointAvailability.add(available ? 1 : 0, { endpoint: endpoint.name });
      
      if (!available) {
        BusinessMetrics.recordError('endpoint_unavailable', endpoint.name.toLowerCase());
      }
      
    } catch (error) {
      console.error(`❌ Erro ao verificar ${endpoint.name}:`, error);
      smokeMetrics.endpointAvailability.add(0, { endpoint: endpoint.name });
      BusinessMetrics.recordError('endpoint_error', endpoint.name.toLowerCase());
    }
  });
}

/**
 * Geração de relatório do smoke test
 */
export function handleSummary(data) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  
  // Adicionar informações específicas do smoke test
  data.testInfo = {
    testType: 'smoke',
    environment: ENVIRONMENT,
    timestamp: timestamp,
    purpose: 'Verificação básica de funcionalidade com carga mínima'
  };
  
  return {
    [`reports/${ENVIRONMENT}/smoke-test-${timestamp}.html`]: htmlReport(data),
    [`reports/${ENVIRONMENT}/smoke-test-${timestamp}.json`]: JSON.stringify(data, null, 2),
    'stdout': textSummary(data, { indent: ' ', enableColors: true })
  };
}