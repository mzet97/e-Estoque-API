// Configurações para ambiente de staging

export const stagingConfig = {
  // URLs base
  baseUrl: 'https://api-staging.eestoque.com',
  apiUrl: 'https://api-staging.eestoque.com/api',
  authUrl: 'https://auth-staging.eestoque.com',
  
  // Configurações de autenticação Keycloak
  auth: {
    realm: 'e-estoque-staging',
    clientId: 'e-estoque-client',
    clientSecret: process.env.KEYCLOAK_CLIENT_SECRET || 'staging-secret',
    grantType: 'password',
    scope: 'openid profile email'
  },

  // Configurações de usuários de teste
  testUsers: {
    admin: {
      username: process.env.TEST_ADMIN_USER || 'admin@staging.eestoque.com',
      password: process.env.TEST_ADMIN_PASS || 'AdminStaging123!',
      roles: ['admin', 'user']
    },
    user: {
      username: process.env.TEST_USER || 'user@staging.eestoque.com',
      password: process.env.TEST_USER_PASS || 'UserStaging123!',
      roles: ['user']
    },
    manager: {
      username: process.env.TEST_MANAGER_USER || 'manager@staging.eestoque.com',
      password: process.env.TEST_MANAGER_PASS || 'ManagerStaging123!',
      roles: ['manager', 'user']
    }
  },

  // Configurações de carga moderada para staging
  load: {
    smoke: {
      vus: 2,
      duration: '1m',
      rampUp: '15s',
      rampDown: '15s'
    },
    normal: {
      vus: 20,
      duration: '5m',
      rampUp: '1m',
      rampDown: '1m'
    },
    stress: {
      vus: 100,
      duration: '10m',
      rampUp: '2m',
      rampDown: '2m'
    },
    spike: {
      vus: 200,
      duration: '5m',
      rampUp: '30s',
      rampDown: '1m'
    }
  },

  // Thresholds moderados para staging
  thresholds: {
    'http_req_duration': ['p(95)<1000', 'p(99)<2000'],
    'http_req_duration{expected_response:true}': ['p(95)<1000'],
    'http_req_failed': ['rate<0.02'], // 2% de erro aceitável
    'http_reqs': ['rate>5'], // Mínimo 5 RPS
    'checks': ['rate>0.98'], // 98% de sucesso
    'iterations': ['rate>2']
  },

  // Configurações de timeout moderadas
  timeouts: {
    http: '45s',
    connection: '20s',
    request: '30s'
  },

  // Configurações de rate limiting
  rateLimit: {
    maxRps: 200,
    burstSize: 50,
    perHost: 20
  },

  // Configurações de retry
  retry: {
    maxRetries: 2,
    backoffMultiplier: 1.5,
    initialDelay: '500ms'
  },

  // Configurações de dados de teste
  testData: {
    generateOnTheFly: false,
    cacheData: true,
    useStaticData: true,
    dataSize: {
      users: 200,
      products: 1000,
      categories: 50,
      companies: 20
    }
  },

  // Configurações de logging
  logging: {
    level: 'info',
    includeRequestBody: false,
    includeResponseBody: false,
    logFailedRequests: true,
    logSlowRequests: true,
    slowRequestThreshold: '2s'
  },

  // Configurações de métricas customizadas
  customMetrics: {
    enabled: true,
    collectSystemMetrics: true,
    collectBusinessMetrics: true,
    metricsInterval: '10s'
  },

  // Configurações de relatórios
  reporting: {
    outputFormats: ['json', 'html', 'influxdb'],
    outputDir: './reports/staging',
    includeGraphs: true,
    includeDetails: false,
    influxdb: {
      url: process.env.INFLUXDB_URL || 'http://influxdb-staging:8086',
      database: 'k6_staging',
      username: process.env.INFLUXDB_USER,
      password: process.env.INFLUXDB_PASS
    }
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
      'User-Agent': 'k6-load-test-staging/1.0.0',
      'X-Environment': 'staging'
    },
    expectedStatusCodes: [200, 201, 204, 400, 401, 403, 404, 422, 429]
  },

  // Configurações de segurança
  security: {
    tls: {
      insecureSkipTLSVerify: false,
      minVersion: 'tls1.2',
      maxVersion: 'tls1.3'
    },
    rateLimit: {
      respectHeaders: true,
      backoffOnLimit: true
    }
  },

  // Configurações de monitoramento
  monitoring: {
    prometheus: {
      enabled: true,
      url: process.env.PROMETHEUS_URL || 'https://prometheus-staging.eestoque.com'
    },
    grafana: {
      enabled: true,
      url: process.env.GRAFANA_URL || 'https://grafana-staging.eestoque.com'
    },
    jaeger: {
      enabled: true,
      url: process.env.JAEGER_URL || 'https://jaeger-staging.eestoque.com'
    },
    newrelic: {
      enabled: false,
      apiKey: process.env.NEWRELIC_API_KEY,
      accountId: process.env.NEWRELIC_ACCOUNT_ID
    }
  },

  // Configurações de alertas
  alerts: {
    enabled: true,
    webhook: process.env.ALERT_WEBHOOK_URL,
    slack: {
      enabled: true,
      webhookUrl: process.env.SLACK_WEBHOOK_URL,
      channel: '#load-tests-staging'
    },
    email: {
      enabled: false,
      smtp: {
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        username: process.env.SMTP_USER,
        password: process.env.SMTP_PASS
      },
      recipients: ['devops@eestoque.com']
    }
  },

  // Configurações de CI/CD
  cicd: {
    enabled: true,
    failOnThresholdBreach: true,
    generateArtifacts: true,
    publishResults: true,
    integrations: {
      jenkins: {
        enabled: false,
        url: process.env.JENKINS_URL,
        token: process.env.JENKINS_TOKEN
      },
      github: {
        enabled: true,
        token: process.env.GITHUB_TOKEN,
        repository: 'eestoque/e-Estoque-API'
      }
    }
  },

  // Configurações de debug
  debug: {
    enabled: false,
    verboseLogging: false,
    saveRequestResponse: false,
    breakOnError: false,
    pauseOnFailure: false
  }
};

// Função para validar configuração
export function validateConfig() {
  const required = ['baseUrl', 'apiUrl', 'authUrl'];
  const missing = required.filter(key => !stagingConfig[key]);
  
  if (missing.length > 0) {
    throw new Error(`Configurações obrigatórias ausentes: ${missing.join(', ')}`);
  }
  
  // Validar variáveis de ambiente críticas
  const envVars = {
    'KEYCLOAK_CLIENT_SECRET': process.env.KEYCLOAK_CLIENT_SECRET,
    'TEST_ADMIN_USER': process.env.TEST_ADMIN_USER,
    'TEST_ADMIN_PASS': process.env.TEST_ADMIN_PASS
  };
  
  const missingEnvVars = Object.entries(envVars)
    .filter(([key, value]) => !value)
    .map(([key]) => key);
  
  if (missingEnvVars.length > 0) {
    console.warn(`Variáveis de ambiente ausentes (usando valores padrão): ${missingEnvVars.join(', ')}`);
  }
  
  return true;
}

// Função para obter configuração com overrides
export function getConfig(overrides = {}) {
  return {
    ...stagingConfig,
    ...overrides
  };
}

export default stagingConfig;