// Smoke Test Demo - Versão simplificada para demonstração
// Este teste não depende da API estar rodando localmente

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';

// Métricas customizadas
const smokeMetrics = {
  criticalPathDuration: new Trend('smoke_critical_path_duration'),
  criticalPathSuccess: new Rate('smoke_critical_path_success'),
  endpointAvailability: new Rate('smoke_endpoint_availability'),
  errorRate: new Rate('smoke_error_rate')
};

// Configuração do teste
export let options = {
  scenarios: {
    smoke_demo: {
      executor: 'constant-vus',
      vus: 2,
      duration: '1m',
      tags: { test_type: 'smoke_demo' }
    }
  },
  thresholds: {
    'http_req_duration': ['p(95)<3000'],
    'http_req_failed': ['rate<0.1'],
    'checks': ['rate>0.9'],
    'smoke_critical_path_success': ['rate>0.95'],
    'smoke_endpoint_availability': ['rate>0.9'],
    'smoke_error_rate': ['rate<0.1']
  }
};

// Setup do teste
export function setup() {
  console.log('🚀 Iniciando Smoke Test Demo...');
  console.log('📊 Ambiente: Demo (usando endpoints públicos)');
  console.log('🔗 Testando conectividade básica...');
  
  // Verificar conectividade básica
  const healthCheck = checkBasicConnectivity();
  if (!healthCheck) {
    console.warn('⚠️ Conectividade limitada, mas continuando teste...');
  }
  
  console.log('✅ Setup concluído');
  
  return {
    startTime: Date.now(),
    testEndpoints: [
      'https://httpbin.org/status/200',
      'https://httpbin.org/json',
      'https://httpbin.org/uuid',
      'https://httpbin.org/delay/1'
    ]
  };
}

// Função principal do teste
export default function(data) {
  group('Smoke Test - Verificações Básicas', function() {
    // Teste 1: Verificar disponibilidade de endpoints
    group('Disponibilidade de Endpoints', function() {
      checkEndpointsAvailability(data);
    });
    
    // Teste 2: Caminho crítico simulado
    group('Caminho Crítico', function() {
      executeCriticalPath(data);
    });
    
    // Teste 3: Teste de carga básica
    group('Carga Básica', function() {
      performBasicLoadTest();
    });
  });
  
  sleep(1);
}

// Teardown do teste
export function teardown(data) {
  const duration = Date.now() - data.startTime;
  console.log(`🏁 Teste concluído em ${duration}ms`);
  console.log('🧹 Executando limpeza...');
}

// Funções auxiliares
function checkBasicConnectivity() {
  try {
    const response = http.get('https://httpbin.org/status/200', {
      timeout: '10s'
    });
    
    const success = check(response, {
      'conectividade básica OK': (r) => r.status === 200
    });
    
    smokeMetrics.endpointAvailability.add(success);
    return success;
  } catch (error) {
    console.error('❌ Erro na verificação de conectividade:', error.message);
    smokeMetrics.errorRate.add(1);
    return false;
  }
  
  smokeMetrics.errorRate.add(0);
}

function checkEndpointsAvailability(data) {
  console.log('🔍 Verificando disponibilidade dos endpoints...');
  
  data.testEndpoints.forEach((endpoint, index) => {
    const response = http.get(endpoint, {
      timeout: '5s',
      tags: { endpoint: `test_${index + 1}` }
    });
    
    const success = check(response, {
      [`endpoint ${index + 1} disponível`]: (r) => r.status === 200,
      [`endpoint ${index + 1} resposta rápida`]: (r) => r.timings.duration < 2000
    });
    
    smokeMetrics.endpointAvailability.add(success);
    
    if (!success) {
      smokeMetrics.errorRate.add(1);
      console.warn(`⚠️ Endpoint ${endpoint} com problemas`);
    } else {
      smokeMetrics.errorRate.add(0);
    }
  });
}

function executeCriticalPath(data) {
  console.log('🎯 Executando caminho crítico...');
  
  const startTime = Date.now();
  let pathSuccess = true;
  
  try {
    // Simular sequência de operações críticas
    
    // 1. Verificar status
    const statusResponse = http.get('https://httpbin.org/status/200');
    const statusCheck = check(statusResponse, {
      'status check OK': (r) => r.status === 200
    });
    pathSuccess = pathSuccess && statusCheck;
    
    // 2. Obter dados JSON
    const dataResponse = http.get('https://httpbin.org/json');
    const dataCheck = check(dataResponse, {
      'data retrieval OK': (r) => r.status === 200 && r.json() !== undefined
    });
    pathSuccess = pathSuccess && dataCheck;
    
    // 3. Teste de POST
    const postResponse = http.post('https://httpbin.org/post', JSON.stringify({
      test: 'smoke_test',
      timestamp: new Date().toISOString()
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    const postCheck = check(postResponse, {
      'POST operation OK': (r) => r.status === 200
    });
    pathSuccess = pathSuccess && postCheck;
    
  } catch (error) {
    console.error('❌ Erro no caminho crítico:', error.message);
    pathSuccess = false;
    smokeMetrics.errorRate.add(1);
  }
  
  if (pathSuccess) {
    smokeMetrics.errorRate.add(0);
  }
  
  const duration = Date.now() - startTime;
  smokeMetrics.criticalPathDuration.add(duration);
  smokeMetrics.criticalPathSuccess.add(pathSuccess);
  
  if (pathSuccess) {
    console.log(`✅ Caminho crítico executado com sucesso em ${duration}ms`);
  } else {
    console.log(`❌ Falha no caminho crítico após ${duration}ms`);
  }
}

function performBasicLoadTest() {
  console.log('⚡ Executando teste de carga básica...');
  
  // Fazer múltiplas requisições simultâneas
  const responses = http.batch([
    ['GET', 'https://httpbin.org/uuid'],
    ['GET', 'https://httpbin.org/uuid'],
    ['GET', 'https://httpbin.org/uuid']
  ]);
  
  responses.forEach((response, index) => {
    const success = check(response, {
      [`batch request ${index + 1} OK`]: (r) => r.status === 200,
      [`batch request ${index + 1} fast`]: (r) => r.timings.duration < 1000
    });
    
    smokeMetrics.errorRate.add(success ? 0 : 1);
  });
}

// Geração de relatórios
export function handleSummary(data) {
  console.log('📊 Gerando relatório do Smoke Test Demo...');
  
  const report = {
    'stdout': textSummary(data, { indent: ' ', enableColors: true }),
    'reports/smoke-test-demo.html': htmlReport(data),
    'reports/smoke-test-demo.json': JSON.stringify(data, null, 2)
  };
  
  // Log de métricas importantes
  console.log('\n📈 Métricas do Smoke Test:');
  console.log(`   - Total de requisições: ${data.metrics.http_reqs?.values?.count || 0}`);
  console.log(`   - Taxa de falha: ${((data.metrics.http_req_failed?.values?.rate || 0) * 100).toFixed(2)}%`);
  console.log(`   - Tempo médio de resposta: ${(data.metrics.http_req_duration?.values?.avg || 0).toFixed(2)}ms`);
  console.log(`   - P95 tempo de resposta: ${(data.metrics.http_req_duration?.values?.['p(95)'] || 0).toFixed(2)}ms`);
  
  if (data.metrics.smoke_critical_path_success) {
    console.log(`   - Sucesso do caminho crítico: ${((data.metrics.smoke_critical_path_success.values.rate || 0) * 100).toFixed(2)}%`);
  }
  
  if (data.metrics.smoke_endpoint_availability) {
    console.log(`   - Disponibilidade dos endpoints: ${((data.metrics.smoke_endpoint_availability.values.rate || 0) * 100).toFixed(2)}%`);
  }
  
  console.log('\n🎯 Smoke Test Demo concluído!');
  
  return report;
}