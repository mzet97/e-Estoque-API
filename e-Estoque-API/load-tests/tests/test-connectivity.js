// Teste simples de conectividade para verificar se o ambiente K6 está funcionando
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Métricas customizadas
const errorRate = new Rate('errors');
const responseTime = new Trend('response_time');

// Configuração do teste
export let options = {
  scenarios: {
    connectivity_test: {
      executor: 'constant-vus',
      vus: 1,
      duration: '30s',
      tags: { test_type: 'connectivity' }
    }
  },
  thresholds: {
    'http_req_duration': ['p(95)<2000'],
    'http_req_failed': ['rate<0.1'],
    'checks': ['rate>0.9'],
    'errors': ['rate<0.1']
  }
};

export default function() {
  console.log('🔍 Testando conectividade básica...');
  
  // Teste com endpoint público
  const response = http.get('https://httpbin.org/status/200', {
    timeout: '10s'
  });
  
  // Validações
  const success = check(response, {
    'status é 200': (r) => r.status === 200,
    'tempo de resposta < 2s': (r) => r.timings.duration < 2000,
    'resposta recebida': (r) => r.body !== undefined
  });
  
  // Registrar métricas
  errorRate.add(!success);
  responseTime.add(response.timings.duration);
  
  if (success) {
    console.log('✅ Conectividade OK');
  } else {
    console.log('❌ Falha na conectividade');
  }
  
  sleep(1);
}

export function handleSummary(data) {
  console.log('📊 Resumo do teste de conectividade:');
  console.log(`   - Requisições: ${data.metrics.http_reqs.values.count}`);
  console.log(`   - Falhas: ${data.metrics.http_req_failed.values.rate * 100}%`);
  console.log(`   - Tempo médio: ${data.metrics.http_req_duration.values.avg}ms`);
  
  return {
    'stdout': JSON.stringify(data, null, 2)
  };
}