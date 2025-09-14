// Configurações para ambiente de desenvolvimento

export const developmentConfig = {
  // URLs base
  baseUrl: 'http://localhost:5000',
  apiUrl: 'http://localhost:5000/api',
  authUrl: 'http://localhost:8080',
  
  // Configurações de autenticação Keycloak
  auth: {
    realm: 'e-estoque',
    clientId: 'e-estoque-client',
    clientSecret: 'WjLGUAvmDyf5lEkbS6zcFnICU6tDrrtW',
    grantType: 'password',
    scope: 'openid profile email'
  },

  // Configurações de usuários de teste
  testUsers: {
    admin: {
      username: 'admin@eestoque.com',
      password: 'Admin123!',
      roles: ['admin', 'user']
    },
    user: {
      username: 'user@eestoque.com',
      password: 'User123!',
      roles: ['user']
    },
    manager: {
      username: 'manager@eestoque.com',
      password: 'Manager123!',
      roles: ['manager', 'user']
    }
  },

  // Configurações de carga reduzida para desenvolvimento
  load: {
    smoke: {
      vus: 1,
      duration: '30s',
      rampUp: '10s',
      rampDown: '10s'
    },
    normal: {
      vus: 5,
      duration: '2m',
      rampUp: '30s',
      rampDown: '30s'
    },
    stress: {
      vus: 20,
      duration: '3m',
      rampUp: '1m',
      rampDown: '1m'
    }
  },

  // Thresholds relaxados para desenvolvimento
  thresholds: {
    'http_req_duration': ['p(95)<2000', 'p(99)<5000'],
    'http_req_duration{expected_response:true}': ['p(95)<2000'],
    'http_req_failed': ['rate<0.05'], // 5% de erro aceitável
    'http_reqs': ['rate>1'], // Mínimo 1 RPS
    'checks': ['rate>0.95'], // 95% de sucesso
    'iterations': ['rate>0.5']
  },

  // Configurações de timeout relaxadas
  timeouts: {
    http: '60s',
    connection: '30s',
    request: '45s'
  },

  // Configurações de rate limiting
  rateLimit: {
    maxRps: 50,
    burstSize: 10,
    perHost: 5
  },

  // Configurações de retry
  retry: {
    maxRetries: 3,
    backoffMultiplier: 2,
    initialDelay: '1s'
  },

  // Configurações de dados de teste
  testData: {
    generateOnTheFly: true,
    cacheData: true,
    dataSize: {
      users: 50,
      products: 200,
      categories: 20,
      companies: 5
    }
  },

  // Configurações de logging
  logging: {
    level: 'debug',
    includeRequestBody: true,
    includeResponseBody: true,
    logFailedRequests: true,
    logSlowRequests: true,
    slowRequestThreshold: '1s'
  },

  // Configurações de métricas customizadas
  customMetrics: {
    enabled: true,
    collectSystemMetrics: true,
    collectBusinessMetrics: true,
    metricsInterval: '5s'
  },

  // Configurações de relatórios
  reporting: {
    outputFormats: ['console', 'json', 'html'],
    outputDir: './reports/development',
    includeGraphs: true,
    includeDetails: true
  },

  // Configurações específicas da API
  api: {
    endpoints: {
      health: '/health',
      metrics: '/metrics',
      auth: '/api/auth',
      products: '/api/products',
      categories: '/api/categories',
      customers: '/api/customers',
      sales: '/api/sales',
      inventories: '/api/inventories',
      companies: '/api/companies',
      taxes: '/api/taxes'
    },
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'k6-load-test-dev/1.0.0'
    },
    expectedStatusCodes: [200, 201, 204, 400, 401, 403, 404, 422]
  },

  // Configurações de banco de dados (para testes que precisam)
  database: {
    host: 'localhost',
    port: 5432,
    database: 'e-estoque',
    username: 'postgres',
    password: 'dsv@123',
    maxConnections: 10
  },

  // Configurações de cache Redis
  redis: {
    host: 'localhost',
    port: 6379,
    password: 'dsv@123',
    database: 0
  },

  // Configurações de mensageria RabbitMQ
  rabbitmq: {
    host: 'localhost',
    port: 5672,
    username: 'dsv',
    password: 'dsv@123',
    vhost: '/'
  },

  // Configurações de monitoramento
  monitoring: {
    prometheus: {
      enabled: true,
      url: 'http://localhost:9090'
    },
    grafana: {
      enabled: true,
      url: 'http://localhost:3000'
    },
    jaeger: {
      enabled: true,
      url: 'http://localhost:16686'
    }
  },

  // Configurações de debug
  debug: {
    enabled: true,
    verboseLogging: true,
    saveRequestResponse: true,
    breakOnError: false,
    pauseOnFailure: false
  }
};

// Função para validar configuração
export function validateConfig() {
  const required = ['baseUrl', 'apiUrl', 'authUrl'];
  const missing = required.filter(key => !developmentConfig[key]);
  
  if (missing.length > 0) {
    throw new Error(`Configurações obrigatórias ausentes: ${missing.join(', ')}`);
  }
  
  return true;
}

// Função para obter configuração com overrides
export function getConfig(overrides = {}) {
  return {
    ...developmentConfig,
    ...overrides
  };
}

export default developmentConfig;