// Configurações para ambiente de produção
// ATENÇÃO: Use com extrema cautela em produção!

export const productionConfig = {
  // URLs base
  baseUrl: 'https://api.eestoque.com',
  apiUrl: 'https://api.eestoque.com/api',
  authUrl: 'https://auth.eestoque.com',
  
  // Configurações de autenticação Keycloak
  auth: {
    realm: 'e-estoque',
    clientId: 'e-estoque-client',
    clientSecret: process.env.KEYCLOAK_CLIENT_SECRET_PROD,
    grantType: 'password',
    scope: 'openid profile email'
  },

  // Configurações de usuários de teste (APENAS para testes controlados)
  testUsers: {
    loadtest: {
      username: process.env.PROD_LOADTEST_USER,
      password: process.env.PROD_LOADTEST_PASS,
      roles: ['user']
    }
  },

  // Configurações de carga MUITO conservadoras para produção
  load: {
    smoke: {
      vus: 1,
      duration: '30s',
      rampUp: '10s',
      rampDown: '10s'
    },
    light: {
      vus: 5,
      duration: '2m',
      rampUp: '30s',
      rampDown: '30s'
    },
    normal: {
      vus: 10,
      duration: '3m',
      rampUp: '1m',
      rampDown: '1m'
    },
    // Stress e spike desabilitados por padrão em produção
    stress: {
      enabled: false,
      vus: 25,
      duration: '5m',
      rampUp: '2m',
      rampDown: '2m'
    },
    spike: {
      enabled: false,
      vus: 50,
      duration: '2m',
      rampUp: '15s',
      rampDown: '1m'
    }
  },

  // Thresholds rigorosos para produção
  thresholds: {
    'http_req_duration': ['p(95)<300', 'p(99)<500'],
    'http_req_duration{expected_response:true}': ['p(95)<300'],
    'http_req_failed': ['rate<0.005'], // 0.5% de erro máximo
    'http_reqs': ['rate>1'], // Mínimo 1 RPS
    'checks': ['rate>0.995'], // 99.5% de sucesso
    'iterations': ['rate>0.5']
  },

  // Configurações de timeout rigorosas
  timeouts: {
    http: '15s',
    connection: '10s',
    request: '12s'
  },

  // Configurações de rate limiting conservadoras
  rateLimit: {
    maxRps: 50, // Limitado para não impactar produção
    burstSize: 10,
    perHost: 5,
    respectServerLimits: true
  },

  // Configurações de retry mínimas
  retry: {
    maxRetries: 1,
    backoffMultiplier: 2,
    initialDelay: '1s'
  },

  // Configurações de dados de teste
  testData: {
    generateOnTheFly: false,
    cacheData: true,
    useStaticData: true,
    readOnly: true, // Apenas operações de leitura
    dataSize: {
      users: 50,
      products: 200,
      categories: 20,
      companies: 5
    }
  },

  // Configurações de logging mínimas
  logging: {
    level: 'warn',
    includeRequestBody: false,
    includeResponseBody: false,
    logFailedRequests: true,
    logSlowRequests: true,
    slowRequestThreshold: '1s',
    sanitizeLogs: true
  },

  // Configurações de métricas customizadas
  customMetrics: {
    enabled: true,
    collectSystemMetrics: false, // Não coletar métricas do sistema em prod
    collectBusinessMetrics: true,
    metricsInterval: '30s'
  },

  // Configurações de relatórios
  reporting: {
    outputFormats: ['json', 'influxdb'],
    outputDir: './reports/production',
    includeGraphs: false,
    includeDetails: false,
    sanitizeData: true,
    influxdb: {
      url: process.env.INFLUXDB_URL_PROD,
      database: 'k6_production',
      username: process.env.INFLUXDB_USER_PROD,
      password: process.env.INFLUXDB_PASS_PROD,
      ssl: true
    }
  },

  // Configurações específicas da API
  api: {
    endpoints: {
      health: '/health',
      // Apenas endpoints de leitura em produção
      products: '/api/products',
      categories: '/api/categories',
      // Endpoints de escrita desabilitados por padrão
      writeEndpoints: {
        enabled: false,
        customers: '/api/customers',
        sales: '/api/sales',
        inventories: '/api/inventories'
      }
    },
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'k6-load-test-prod/1.0.0',
      'X-Environment': 'production',
      'X-Load-Test': 'true'
    },
    expectedStatusCodes: [200, 201, 204, 400, 401, 403, 404, 422, 429, 503]
  },

  // Configurações de segurança rigorosas
  security: {
    tls: {
      insecureSkipTLSVerify: false,
      minVersion: 'tls1.2',
      maxVersion: 'tls1.3',
      verifyHostname: true
    },
    rateLimit: {
      respectHeaders: true,
      backoffOnLimit: true,
      maxBackoffTime: '60s'
    },
    authentication: {
      required: true,
      tokenRefresh: true,
      tokenExpiry: '15m'
    }
  },

  // Configurações de monitoramento
  monitoring: {
    prometheus: {
      enabled: true,
      url: process.env.PROMETHEUS_URL_PROD,
      auth: {
        username: process.env.PROMETHEUS_USER_PROD,
        password: process.env.PROMETHEUS_PASS_PROD
      }
    },
    grafana: {
      enabled: true,
      url: process.env.GRAFANA_URL_PROD
    },
    jaeger: {
      enabled: true,
      url: process.env.JAEGER_URL_PROD
    },
    newrelic: {
      enabled: true,
      apiKey: process.env.NEWRELIC_API_KEY_PROD,
      accountId: process.env.NEWRELIC_ACCOUNT_ID_PROD
    }
  },

  // Configurações de alertas críticos
  alerts: {
    enabled: true,
    immediate: true,
    webhook: process.env.ALERT_WEBHOOK_URL_PROD,
    slack: {
      enabled: true,
      webhookUrl: process.env.SLACK_WEBHOOK_URL_PROD,
      channel: '#alerts-production',
      mentionOnCritical: true
    },
    email: {
      enabled: true,
      smtp: {
        host: process.env.SMTP_HOST_PROD,
        port: process.env.SMTP_PORT_PROD,
        username: process.env.SMTP_USER_PROD,
        password: process.env.SMTP_PASS_PROD,
        ssl: true
      },
      recipients: [
        'devops@eestoque.com',
        'sre@eestoque.com',
        'cto@eestoque.com'
      ]
    },
    pagerduty: {
      enabled: true,
      integrationKey: process.env.PAGERDUTY_INTEGRATION_KEY_PROD
    }
  },

  // Configurações de CI/CD
  cicd: {
    enabled: true,
    requireApproval: true, // Requer aprovação para testes em produção
    failOnThresholdBreach: true,
    generateArtifacts: true,
    publishResults: true,
    notifyStakeholders: true,
    integrations: {
      jenkins: {
        enabled: true,
        url: process.env.JENKINS_URL_PROD,
        token: process.env.JENKINS_TOKEN_PROD
      },
      github: {
        enabled: true,
        token: process.env.GITHUB_TOKEN_PROD,
        repository: 'eestoque/e-Estoque-API'
      }
    }
  },

  // Configurações de backup e rollback
  backup: {
    enabled: true,
    createSnapshot: true,
    rollbackOnFailure: true,
    notifyOnRollback: true
  },

  // Configurações de debug desabilitadas
  debug: {
    enabled: false,
    verboseLogging: false,
    saveRequestResponse: false,
    breakOnError: false,
    pauseOnFailure: true // Pausar em caso de falha
  },

  // Configurações de compliance
  compliance: {
    gdpr: {
      enabled: true,
      anonymizeData: true,
      dataRetention: '30d'
    },
    audit: {
      enabled: true,
      logAllRequests: true,
      includeUserAgent: true,
      includeTimestamp: true
    }
  }
};

// Função para validar configuração rigorosamente
export function validateConfig() {
  const required = ['baseUrl', 'apiUrl', 'authUrl'];
  const missing = required.filter(key => !productionConfig[key]);
  
  if (missing.length > 0) {
    throw new Error(`Configurações obrigatórias ausentes: ${missing.join(', ')}`);
  }
  
  // Validar variáveis de ambiente críticas
  const criticalEnvVars = {
    'KEYCLOAK_CLIENT_SECRET_PROD': process.env.KEYCLOAK_CLIENT_SECRET_PROD,
    'PROD_LOADTEST_USER': process.env.PROD_LOADTEST_USER,
    'PROD_LOADTEST_PASS': process.env.PROD_LOADTEST_PASS
  };
  
  const missingCriticalVars = Object.entries(criticalEnvVars)
    .filter(([key, value]) => !value)
    .map(([key]) => key);
  
  if (missingCriticalVars.length > 0) {
    throw new Error(`Variáveis de ambiente críticas ausentes: ${missingCriticalVars.join(', ')}`);
  }
  
  // Validar se testes destrutivos estão desabilitados
  if (productionConfig.load.stress.enabled || productionConfig.load.spike.enabled) {
    throw new Error('Testes de stress e spike devem estar desabilitados em produção!');
  }
  
  // Validar se apenas operações de leitura estão habilitadas
  if (!productionConfig.testData.readOnly) {
    throw new Error('Apenas operações de leitura devem estar habilitadas em produção!');
  }
  
  return true;
}

// Função para obter configuração com validações extras
export function getConfig(overrides = {}) {
  // Validar antes de retornar
  validateConfig();
  
  // Aplicar overrides apenas se não forem destrutivos
  const safeOverrides = { ...overrides };
  
  // Remover overrides perigosos
  delete safeOverrides.testData?.readOnly;
  delete safeOverrides.load?.stress?.enabled;
  delete safeOverrides.load?.spike?.enabled;
  
  return {
    ...productionConfig,
    ...safeOverrides
  };
}

// Função para confirmar execução em produção
export function confirmProductionExecution() {
  const confirmation = process.env.CONFIRM_PRODUCTION_LOAD_TEST;
  
  if (confirmation !== 'YES_I_UNDERSTAND_THE_RISKS') {
    throw new Error(
      'Para executar testes de carga em produção, defina a variável de ambiente: ' +
      'CONFIRM_PRODUCTION_LOAD_TEST=YES_I_UNDERSTAND_THE_RISKS'
    );
  }
  
  console.warn('⚠️  ATENÇÃO: Executando testes de carga em PRODUÇÃO!');
  console.warn('⚠️  Monitorar métricas de sistema e aplicação continuamente.');
  console.warn('⚠️  Interromper imediatamente se houver degradação de performance.');
  
  return true;
}

export default productionConfig;