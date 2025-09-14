// Configurações globais do k6 para e-Estoque-API

export const config = {
  // Configurações de HTTP
  http: {
    timeout: '30s',
    responseCallback: null,
    cookieJar: null,
    userAgent: 'k6-load-test/1.0.0 (e-Estoque-API)',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'User-Agent': 'k6-load-test/1.0.0'
    }
  },

  // Configurações de TLS/SSL
  tls: {
    insecureSkipTLSVerify: true, // Para desenvolvimento
    minVersion: 'tls1.2',
    maxVersion: 'tls1.3'
  },

  // Configurações de DNS
  dns: {
    ttl: '5m',
    select: 'first',
    policy: 'preferIPv4'
  },

  // Configurações de rate limiting
  rps: {
    max: 1000 // Máximo de requests por segundo
  },

  // Configurações de batch
  batch: {
    size: 20, // Número de requests em paralelo
    perHost: 6 // Requests por host
  },

  // Configurações de iterações
  iterations: {
    gracefulStop: '30s',
    gracefulRampDown: '30s'
  },

  // Configurações de logs
  logs: {
    level: 'info', // trace, debug, info, warn, error
    format: 'text' // text, json
  },

  // Configurações de métricas
  metrics: {
    // Métricas customizadas padrão
    custom: {
      business_transaction_duration: 'trend',
      business_transaction_rate: 'rate',
      api_response_time_p95: 'trend',
      api_response_time_p99: 'trend',
      error_rate_by_endpoint: 'rate',
      concurrent_users: 'gauge'
    }
  },

  // Thresholds globais padrão
  thresholds: {
    // Tempo de resposta
    'http_req_duration': ['p(95)<500', 'p(99)<1000'],
    'http_req_duration{expected_response:true}': ['p(95)<500'],
    
    // Taxa de erro
    'http_req_failed': ['rate<0.01'], // < 1% de erro
    
    // Throughput
    'http_reqs': ['rate>10'], // > 10 RPS
    
    // Checks
    'checks': ['rate>0.99'], // > 99% de sucesso
    
    // Iterações
    'iterations': ['rate>1']
  },

  // Configurações de ambiente
  environments: {
    development: {
      baseUrl: 'http://localhost:5000',
      authUrl: 'http://localhost:8080',
      timeout: '60s',
      rps: 50,
      thresholds: {
        'http_req_duration': ['p(95)<1000', 'p(99)<2000'],
        'http_req_failed': ['rate<0.05']
      }
    },
    staging: {
      baseUrl: 'https://api-staging.eestoque.com',
      authUrl: 'https://auth-staging.eestoque.com',
      timeout: '30s',
      rps: 200,
      thresholds: {
        'http_req_duration': ['p(95)<500', 'p(99)<1000'],
        'http_req_failed': ['rate<0.01']
      }
    },
    production: {
      baseUrl: 'https://api.eestoque.com',
      authUrl: 'https://auth.eestoque.com',
      timeout: '15s',
      rps: 100, // Limitado para produção
      thresholds: {
        'http_req_duration': ['p(95)<300', 'p(99)<500'],
        'http_req_failed': ['rate<0.005']
      }
    }
  },

  // Configurações de cenários padrão
  scenarios: {
    smoke: {
      executor: 'constant-vus',
      vus: 1,
      duration: '1m'
    },
    load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '2m', target: 10 },
        { duration: '5m', target: 10 },
        { duration: '2m', target: 0 }
      ]
    },
    stress: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '2m', target: 10 },
        { duration: '5m', target: 50 },
        { duration: '5m', target: 100 },
        { duration: '5m', target: 200 },
        { duration: '2m', target: 0 }
      ]
    },
    spike: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 10 },
        { duration: '30s', target: 100 },
        { duration: '1m', target: 10 },
        { duration: '30s', target: 200 },
        { duration: '1m', target: 0 }
      ]
    },
    endurance: {
      executor: 'constant-vus',
      vus: 50,
      duration: '30m'
    }
  },

  // Configurações de dados de teste
  testData: {
    users: {
      count: 100,
      file: './data/users.json'
    },
    products: {
      count: 1000,
      file: './data/products.json'
    },
    categories: {
      count: 50,
      file: './data/categories.json'
    }
  },

  // Configurações de relatórios
  reports: {
    outputDir: './reports',
    formats: ['html', 'json', 'csv'],
    includeSystemMetrics: true,
    includeCustomMetrics: true
  }
};

// Função para obter configuração por ambiente
export function getEnvironmentConfig(env = 'development') {
  const envConfig = config.environments[env] || config.environments.development;
  return {
    ...config,
    ...envConfig
  };
}

// Função para obter configuração de cenário
export function getScenarioConfig(scenario = 'load') {
  return config.scenarios[scenario] || config.scenarios.load;
}

// Função para obter thresholds por ambiente
export function getThresholds(env = 'development') {
  const envConfig = config.environments[env] || config.environments.development;
  return envConfig.thresholds || config.thresholds;
}

// Exportar configuração padrão
export default config;