// Metrics Configuration - Configuração de métricas customizadas
// Objetivo: Definir métricas de negócio e thresholds específicos

import { Trend, Counter, Rate, Gauge } from 'k6/metrics';

/**
 * Métricas customizadas de negócio
 */
export const businessMetrics = {
  // Métricas de autenticação
  auth_login_duration: new Trend('auth_login_duration'),
  auth_login_success_rate: new Rate('auth_login_success_rate'),
  auth_token_refresh_duration: new Trend('auth_token_refresh_duration'),
  auth_failures: new Counter('auth_failures'),
  
  // Métricas de produtos
  product_search_duration: new Trend('product_search_duration'),
  product_detail_duration: new Trend('product_detail_duration'),
  product_list_duration: new Trend('product_list_duration'),
  product_not_found_rate: new Rate('product_not_found_rate'),
  
  // Métricas de carrinho e pedidos
  cart_add_duration: new Trend('cart_add_duration'),
  cart_update_duration: new Trend('cart_update_duration'),
  order_creation_duration: new Trend('order_creation_duration'),
  order_success_rate: new Rate('order_success_rate'),
  payment_processing_duration: new Trend('payment_processing_duration'),
  payment_success_rate: new Rate('payment_success_rate'),
  
  // Métricas de estoque
  inventory_update_duration: new Trend('inventory_update_duration'),
  inventory_check_duration: new Trend('inventory_check_duration'),
  stock_availability_rate: new Rate('stock_availability_rate'),
  
  // Métricas de relatórios
  report_generation_duration: new Trend('report_generation_duration'),
  report_export_duration: new Trend('report_export_duration'),
  dashboard_load_duration: new Trend('dashboard_load_duration'),
  
  // Métricas de API
  api_rate_limit_hits: new Counter('api_rate_limit_hits'),
  api_bulk_operation_duration: new Trend('api_bulk_operation_duration'),
  api_sync_duration: new Trend('api_sync_duration'),
  
  // Métricas de sistema
  database_connection_duration: new Trend('database_connection_duration'),
  cache_hit_rate: new Rate('cache_hit_rate'),
  memory_usage: new Gauge('memory_usage'),
  cpu_usage: new Gauge('cpu_usage'),
  
  // Métricas de experiência do usuário
  page_load_complete: new Trend('page_load_complete'),
  first_contentful_paint: new Trend('first_contentful_paint'),
  largest_contentful_paint: new Trend('largest_contentful_paint'),
  cumulative_layout_shift: new Trend('cumulative_layout_shift'),
  
  // Métricas de erro
  business_errors: new Counter('business_errors'),
  validation_errors: new Counter('validation_errors'),
  timeout_errors: new Counter('timeout_errors'),
  server_errors: new Counter('server_errors')
};

/**
 * Thresholds por tipo de teste
 */
export const thresholds = {
  
  // Thresholds para Smoke Test
  smoke: {
    // Disponibilidade básica
    http_req_failed: ['rate<0.01'], // < 1% de falhas
    http_req_duration: ['p(95)<2000'], // 95% < 2s
    
    // Autenticação
    auth_login_duration: ['p(95)<1000'], // Login < 1s
    auth_login_success_rate: ['rate>0.99'], // 99% sucesso
    
    // Operações básicas
    product_list_duration: ['p(95)<500'], // Lista produtos < 500ms
    product_detail_duration: ['p(95)<300'], // Detalhe produto < 300ms
    
    // Verificações críticas
    business_errors: ['count<1'], // Zero erros de negócio
    server_errors: ['count<1'] // Zero erros de servidor
  },
  
  // Thresholds para Load Test
  load: {
    // Performance geral
    http_req_failed: ['rate<0.05'], // < 5% de falhas
    http_req_duration: [
      'p(50)<800',   // 50% < 800ms
      'p(95)<3000',  // 95% < 3s
      'p(99)<5000'   // 99% < 5s
    ],
    
    // Autenticação
    auth_login_duration: ['p(95)<2000'],
    auth_login_success_rate: ['rate>0.95'],
    auth_token_refresh_duration: ['p(95)<500'],
    
    // Produtos
    product_search_duration: ['p(95)<1000'],
    product_list_duration: ['p(95)<800'],
    product_detail_duration: ['p(95)<500'],
    product_not_found_rate: ['rate<0.02'],
    
    // Carrinho e pedidos
    cart_add_duration: ['p(95)<1000'],
    order_creation_duration: ['p(95)<3000'],
    order_success_rate: ['rate>0.98'],
    payment_processing_duration: ['p(95)<5000'],
    payment_success_rate: ['rate>0.97'],
    
    // Estoque
    inventory_update_duration: ['p(95)<2000'],
    inventory_check_duration: ['p(95)<500'],
    stock_availability_rate: ['rate>0.95'],
    
    // Relatórios
    report_generation_duration: ['p(95)<10000'],
    dashboard_load_duration: ['p(95)<2000'],
    
    // Sistema
    cache_hit_rate: ['rate>0.80'], // 80% cache hit
    
    // UX
    page_load_complete: ['p(95)<3000'],
    first_contentful_paint: ['p(95)<1500'],
    
    // Erros
    business_errors: ['count<10'],
    validation_errors: ['count<5'],
    timeout_errors: ['count<3']
  },
  
  // Thresholds para Stress Test
  stress: {
    // Performance sob stress
    http_req_failed: ['rate<0.10'], // < 10% de falhas
    http_req_duration: [
      'p(50)<1500',  // 50% < 1.5s
      'p(95)<8000',  // 95% < 8s
      'p(99)<15000'  // 99% < 15s
    ],
    
    // Autenticação (degradação aceitável)
    auth_login_duration: ['p(95)<5000'],
    auth_login_success_rate: ['rate>0.90'],
    
    // Produtos (performance degradada)
    product_search_duration: ['p(95)<3000'],
    product_list_duration: ['p(95)<2000'],
    product_detail_duration: ['p(95)<1000'],
    
    // Carrinho e pedidos (críticos)
    order_creation_duration: ['p(95)<10000'],
    order_success_rate: ['rate>0.95'],
    payment_processing_duration: ['p(95)<15000'],
    payment_success_rate: ['rate>0.93'],
    
    // Sistema (limites de stress)
    cache_hit_rate: ['rate>0.70'],
    
    // Erros (tolerância maior)
    business_errors: ['count<50'],
    timeout_errors: ['count<20']
  },
  
  // Thresholds para Spike Test
  spike: {
    // Recuperação após spike
    http_req_failed: ['rate<0.15'], // < 15% durante spike
    http_req_duration: [
      'p(50)<2000',  // 50% < 2s
      'p(95)<10000', // 95% < 10s
      'p(99)<20000'  // 99% < 20s
    ],
    
    // Funcionalidades críticas
    auth_login_success_rate: ['rate>0.85'],
    order_success_rate: ['rate>0.90'],
    payment_success_rate: ['rate>0.90'],
    
    // Recuperação do sistema
    cache_hit_rate: ['rate>0.60'],
    
    // Tolerância a erros durante spike
    business_errors: ['count<100'],
    timeout_errors: ['count<50']
  }
};

/**
 * Configurações de SLA por ambiente
 */
export const slaConfig = {
  development: {
    availability: 0.95, // 95%
    responseTime: {
      p50: 1000,  // 1s
      p95: 3000,  // 3s
      p99: 8000   // 8s
    },
    errorRate: 0.05, // 5%
    throughput: {
      min: 10,  // req/s
      target: 50
    }
  },
  
  staging: {
    availability: 0.98, // 98%
    responseTime: {
      p50: 800,   // 800ms
      p95: 2000,  // 2s
      p99: 5000   // 5s
    },
    errorRate: 0.02, // 2%
    throughput: {
      min: 50,   // req/s
      target: 200
    }
  },
  
  production: {
    availability: 0.999, // 99.9%
    responseTime: {
      p50: 500,   // 500ms
      p95: 1500,  // 1.5s
      p99: 3000   // 3s
    },
    errorRate: 0.001, // 0.1%
    throughput: {
      min: 100,   // req/s
      target: 1000
    }
  }
};

/**
 * Métricas por endpoint
 */
export const endpointMetrics = {
  '/api/auth/login': {
    metrics: ['auth_login_duration', 'auth_login_success_rate'],
    thresholds: {
      duration: 'p(95)<1000',
      success_rate: 'rate>0.99'
    },
    businessImpact: 'critical'
  },
  
  '/api/products': {
    metrics: ['product_list_duration', 'product_not_found_rate'],
    thresholds: {
      duration: 'p(95)<500',
      not_found: 'rate<0.01'
    },
    businessImpact: 'high'
  },
  
  '/api/products/{id}': {
    metrics: ['product_detail_duration'],
    thresholds: {
      duration: 'p(95)<300'
    },
    businessImpact: 'high'
  },
  
  '/api/cart/items': {
    metrics: ['cart_add_duration'],
    thresholds: {
      duration: 'p(95)<800'
    },
    businessImpact: 'critical'
  },
  
  '/api/orders': {
    metrics: ['order_creation_duration', 'order_success_rate'],
    thresholds: {
      duration: 'p(95)<3000',
      success_rate: 'rate>0.98'
    },
    businessImpact: 'critical'
  },
  
  '/api/payments/process': {
    metrics: ['payment_processing_duration', 'payment_success_rate'],
    thresholds: {
      duration: 'p(95)<5000',
      success_rate: 'rate>0.97'
    },
    businessImpact: 'critical'
  }
};

/**
 * Classe para gerenciar métricas
 */
export class MetricsManager {
  constructor(environment = 'development') {
    this.environment = environment;
    this.sla = slaConfig[environment];
    this.activeMetrics = new Set();
  }
  
  /**
   * Registrar métrica customizada
   */
  recordMetric(metricName, value, tags = {}) {
    if (businessMetrics[metricName]) {
      businessMetrics[metricName].add(value, tags);
      this.activeMetrics.add(metricName);
    }
  }
  
  /**
   * Registrar duração de operação
   */
  recordDuration(operation, startTime, tags = {}) {
    const duration = Date.now() - startTime;
    const metricName = `${operation}_duration`;
    this.recordMetric(metricName, duration, tags);
    return duration;
  }
  
  /**
   * Registrar taxa de sucesso
   */
  recordSuccessRate(operation, success, tags = {}) {
    const metricName = `${operation}_success_rate`;
    this.recordMetric(metricName, success ? 1 : 0, tags);
  }
  
  /**
   * Registrar erro de negócio
   */
  recordBusinessError(errorType, details = {}) {
    this.recordMetric('business_errors', 1, {
      error_type: errorType,
      ...details
    });
  }
  
  /**
   * Verificar se SLA está sendo atendido
   */
  checkSLA(metricName, value) {
    // Implementar verificação de SLA em tempo real
    const slaValue = this.getSLAValue(metricName);
    return value <= slaValue;
  }
  
  getSLAValue(metricName) {
    // Mapear métricas para valores de SLA
    const mapping = {
      'http_req_duration': this.sla.responseTime.p95,
      'auth_login_duration': 1000,
      'order_creation_duration': 3000
    };
    
    return mapping[metricName] || 1000;
  }
  
  /**
   * Gerar relatório de métricas
   */
  generateMetricsReport() {
    return {
      environment: this.environment,
      sla: this.sla,
      activeMetrics: Array.from(this.activeMetrics),
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Função para obter thresholds por tipo de teste
 */
export function getThresholds(testType, customThresholds = {}) {
  const baseThresholds = thresholds[testType] || thresholds.load;
  return {
    ...baseThresholds,
    ...customThresholds
  };
}

/**
 * Função para obter métricas por cenário
 */
export function getScenarioMetrics(scenarioName) {
  const scenarioMetricsMap = {
    'customerBrowsing': [
      'product_list_duration',
      'product_detail_duration',
      'product_search_duration'
    ],
    'completePurchase': [
      'auth_login_duration',
      'cart_add_duration',
      'order_creation_duration',
      'payment_processing_duration'
    ],
    'inventoryManagement': [
      'inventory_update_duration',
      'inventory_check_duration',
      'dashboard_load_duration'
    ],
    'salesReporting': [
      'report_generation_duration',
      'dashboard_load_duration'
    ],
    'apiIntegration': [
      'api_bulk_operation_duration',
      'api_sync_duration'
    ]
  };
  
  return scenarioMetricsMap[scenarioName] || [];
}

export default {
  businessMetrics,
  thresholds,
  slaConfig,
  endpointMetrics,
  MetricsManager,
  getThresholds,
  getScenarioMetrics
};