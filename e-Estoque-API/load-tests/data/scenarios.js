// Test Scenarios - Cenários de teste predefinidos
// Objetivo: Definir cenários realistas baseados em padrões de uso reais

import { testDataGenerator } from './test-data.js';

/**
 * Cenários de teste baseados em jornadas de usuário reais
 */
export const testScenarios = {
  
  /**
   * Cenário: Navegação de Cliente
   * Simula um cliente navegando pela loja
   */
  customerBrowsing: {
    name: 'Customer Browsing',
    description: 'Cliente navegando e pesquisando produtos',
    weight: 40, // 40% dos usuários
    steps: [
      {
        name: 'Acessar página inicial',
        endpoint: '/api/products',
        method: 'GET',
        params: { page: 1, pageSize: 20 },
        thinkTime: [2, 5]
      },
      {
        name: 'Buscar produtos por categoria',
        endpoint: '/api/products',
        method: 'GET',
        params: { category: 'dynamic', page: 1, pageSize: 15 },
        thinkTime: [3, 7]
      },
      {
        name: 'Ver detalhes do produto',
        endpoint: '/api/products/{id}',
        method: 'GET',
        params: { id: 'dynamic' },
        thinkTime: [5, 10]
      },
      {
        name: 'Buscar produtos relacionados',
        endpoint: '/api/products',
        method: 'GET',
        params: { related: 'dynamic', pageSize: 8 },
        thinkTime: [2, 4]
      }
    ],
    userData: {
      sessionDuration: [300, 900], // 5-15 minutos
      conversionRate: 0.15, // 15% fazem compra
      bounceRate: 0.25 // 25% saem rapidamente
    }
  },
  
  /**
   * Cenário: Compra Completa
   * Simula processo completo de compra
   */
  completePurchase: {
    name: 'Complete Purchase',
    description: 'Processo completo de compra do produto',
    weight: 15, // 15% dos usuários
    requiresAuth: true,
    steps: [
      {
        name: 'Login do cliente',
        endpoint: '/api/auth/login',
        method: 'POST',
        body: 'dynamic',
        thinkTime: [1, 3]
      },
      {
        name: 'Buscar produtos',
        endpoint: '/api/products',
        method: 'GET',
        params: { page: 1, pageSize: 12 },
        thinkTime: [3, 6]
      },
      {
        name: 'Adicionar ao carrinho',
        endpoint: '/api/cart/items',
        method: 'POST',
        body: {
          productId: 'dynamic',
          quantity: 'random:1-3'
        },
        thinkTime: [2, 4]
      },
      {
        name: 'Ver carrinho',
        endpoint: '/api/cart',
        method: 'GET',
        thinkTime: [3, 5]
      },
      {
        name: 'Calcular frete',
        endpoint: '/api/shipping/calculate',
        method: 'POST',
        body: {
          zipCode: 'dynamic',
          items: 'dynamic'
        },
        thinkTime: [2, 4]
      },
      {
        name: 'Finalizar pedido',
        endpoint: '/api/orders',
        method: 'POST',
        body: 'dynamic',
        thinkTime: [5, 10]
      },
      {
        name: 'Confirmar pagamento',
        endpoint: '/api/payments/process',
        method: 'POST',
        body: 'dynamic',
        thinkTime: [3, 8]
      }
    ],
    userData: {
      sessionDuration: [600, 1800], // 10-30 minutos
      averageOrderValue: [100, 500],
      paymentMethods: ['credit_card', 'pix', 'boleto']
    }
  },
  
  /**
   * Cenário: Gestão de Estoque (Admin)
   * Simula administrador gerenciando estoque
   */
  inventoryManagement: {
    name: 'Inventory Management',
    description: 'Administrador gerenciando produtos e estoque',
    weight: 10, // 10% dos usuários
    requiresAuth: true,
    userRole: 'admin',
    steps: [
      {
        name: 'Login admin',
        endpoint: '/api/auth/login',
        method: 'POST',
        body: 'admin_credentials',
        thinkTime: [1, 2]
      },
      {
        name: 'Dashboard de estoque',
        endpoint: '/api/dashboard/inventory',
        method: 'GET',
        thinkTime: [3, 5]
      },
      {
        name: 'Listar produtos com baixo estoque',
        endpoint: '/api/products',
        method: 'GET',
        params: { lowStock: true, pageSize: 50 },
        thinkTime: [2, 4]
      },
      {
        name: 'Atualizar estoque',
        endpoint: '/api/products/{id}/stock',
        method: 'PUT',
        body: {
          quantity: 'random:50-200',
          reason: 'Reposição'
        },
        thinkTime: [2, 3]
      },
      {
        name: 'Criar novo produto',
        endpoint: '/api/products',
        method: 'POST',
        body: 'dynamic_product',
        thinkTime: [10, 20]
      },
      {
        name: 'Relatório de movimentação',
        endpoint: '/api/reports/inventory-movement',
        method: 'GET',
        params: { period: '30days' },
        thinkTime: [5, 8]
      }
    ],
    userData: {
      sessionDuration: [1200, 3600], // 20-60 minutos
      operationsPerSession: [5, 15]
    }
  },
  
  /**
   * Cenário: Consulta de Vendas (Manager)
   * Simula gerente consultando relatórios
   */
  salesReporting: {
    name: 'Sales Reporting',
    description: 'Gerente consultando relatórios de vendas',
    weight: 8, // 8% dos usuários
    requiresAuth: true,
    userRole: 'manager',
    steps: [
      {
        name: 'Login gerente',
        endpoint: '/api/auth/login',
        method: 'POST',
        body: 'manager_credentials',
        thinkTime: [1, 2]
      },
      {
        name: 'Dashboard de vendas',
        endpoint: '/api/dashboard/sales',
        method: 'GET',
        thinkTime: [3, 5]
      },
      {
        name: 'Relatório de vendas diário',
        endpoint: '/api/reports/sales',
        method: 'GET',
        params: { period: 'today' },
        thinkTime: [4, 6]
      },
      {
        name: 'Top produtos vendidos',
        endpoint: '/api/reports/top-products',
        method: 'GET',
        params: { period: '7days', limit: 20 },
        thinkTime: [3, 5]
      },
      {
        name: 'Análise de clientes',
        endpoint: '/api/reports/customers',
        method: 'GET',
        params: { period: '30days' },
        thinkTime: [5, 8]
      },
      {
        name: 'Exportar relatório',
        endpoint: '/api/reports/sales/export',
        method: 'POST',
        body: {
          format: 'xlsx',
          period: '30days'
        },
        thinkTime: [2, 4]
      }
    ],
    userData: {
      sessionDuration: [900, 2700], // 15-45 minutos
      reportsPerSession: [3, 8]
    }
  },
  
  /**
   * Cenário: API Integration
   * Simula integração via API (sistemas externos)
   */
  apiIntegration: {
    name: 'API Integration',
    description: 'Integração de sistemas externos via API',
    weight: 12, // 12% do tráfego
    requiresAuth: true,
    authType: 'api_key',
    steps: [
      {
        name: 'Sincronizar produtos',
        endpoint: '/api/sync/products',
        method: 'GET',
        params: { lastSync: 'dynamic' },
        thinkTime: [0.1, 0.5]
      },
      {
        name: 'Atualizar preços em lote',
        endpoint: '/api/products/bulk-update',
        method: 'PUT',
        body: 'bulk_price_update',
        thinkTime: [0.2, 1]
      },
      {
        name: 'Consultar pedidos',
        endpoint: '/api/orders',
        method: 'GET',
        params: { status: 'pending', limit: 100 },
        thinkTime: [0.1, 0.3]
      },
      {
        name: 'Atualizar status de pedidos',
        endpoint: '/api/orders/bulk-status',
        method: 'PUT',
        body: 'bulk_status_update',
        thinkTime: [0.2, 0.8]
      }
    ],
    userData: {
      requestsPerMinute: [10, 30],
      batchSize: [10, 100]
    }
  },
  
  /**
   * Cenário: Mobile App Usage
   * Simula uso via aplicativo mobile
   */
  mobileAppUsage: {
    name: 'Mobile App Usage',
    description: 'Uso da aplicação via mobile',
    weight: 15, // 15% dos usuários
    deviceType: 'mobile',
    steps: [
      {
        name: 'App startup',
        endpoint: '/api/app/config',
        method: 'GET',
        thinkTime: [1, 3]
      },
      {
        name: 'Produtos em destaque',
        endpoint: '/api/products/featured',
        method: 'GET',
        params: { limit: 10 },
        thinkTime: [2, 4]
      },
      {
        name: 'Busca por voz/texto',
        endpoint: '/api/search',
        method: 'GET',
        params: { q: 'dynamic', mobile: true },
        thinkTime: [3, 6]
      },
      {
        name: 'Filtrar por localização',
        endpoint: '/api/products',
        method: 'GET',
        params: { 
          location: 'dynamic',
          radius: '10km',
          available: true
        },
        thinkTime: [2, 5]
      },
      {
        name: 'Notificações push',
        endpoint: '/api/notifications',
        method: 'GET',
        thinkTime: [1, 2]
      }
    ],
    userData: {
      sessionDuration: [180, 600], // 3-10 minutos (sessões mais curtas)
      networkConditions: ['3g', '4g', 'wifi'],
      offlineCapability: true
    }
  }
};

/**
 * Configurações de carga por tipo de teste
 */
export const loadProfiles = {
  smoke: {
    totalUsers: 1,
    duration: '2m',
    scenarios: {
      customerBrowsing: { weight: 100 }
    }
  },
  
  load: {
    totalUsers: 20,
    duration: '10m',
    scenarios: {
      customerBrowsing: { weight: 40 },
      completePurchase: { weight: 15 },
      inventoryManagement: { weight: 10 },
      salesReporting: { weight: 8 },
      apiIntegration: { weight: 12 },
      mobileAppUsage: { weight: 15 }
    }
  },
  
  stress: {
    totalUsers: 100,
    duration: '20m',
    scenarios: {
      customerBrowsing: { weight: 50 },
      completePurchase: { weight: 20 },
      inventoryManagement: { weight: 8 },
      salesReporting: { weight: 5 },
      apiIntegration: { weight: 12 },
      mobileAppUsage: { weight: 5 }
    }
  },
  
  spike: {
    baseUsers: 10,
    spikeUsers: 100,
    spikeDuration: '2m',
    scenarios: {
      customerBrowsing: { weight: 60 },
      completePurchase: { weight: 25 },
      apiIntegration: { weight: 15 }
    }
  }
};

/**
 * Padrões de tráfego realistas
 */
export const trafficPatterns = {
  businessHours: {
    name: 'Horário Comercial',
    description: 'Padrão de tráfego durante horário comercial',
    timeSlots: [
      { hour: 8, multiplier: 0.3 },
      { hour: 9, multiplier: 0.6 },
      { hour: 10, multiplier: 0.8 },
      { hour: 11, multiplier: 1.0 },
      { hour: 12, multiplier: 0.7 }, // Almoço
      { hour: 13, multiplier: 0.5 },
      { hour: 14, multiplier: 0.9 },
      { hour: 15, multiplier: 1.2 }, // Pico
      { hour: 16, multiplier: 1.1 },
      { hour: 17, multiplier: 0.8 },
      { hour: 18, multiplier: 0.4 }
    ]
  },
  
  ecommercePeak: {
    name: 'Pico E-commerce',
    description: 'Padrão de pico de vendas online',
    timeSlots: [
      { hour: 19, multiplier: 0.8 },
      { hour: 20, multiplier: 1.5 }, // Pico noturno
      { hour: 21, multiplier: 2.0 }, // Maior pico
      { hour: 22, multiplier: 1.8 },
      { hour: 23, multiplier: 1.2 }
    ]
  },
  
  blackFriday: {
    name: 'Black Friday',
    description: 'Padrão de tráfego em eventos especiais',
    multiplier: 10, // 10x o tráfego normal
    duration: '24h',
    spikes: [
      { time: '00:00', multiplier: 15 }, // Meia-noite
      { time: '09:00', multiplier: 12 }, // Manhã
      { time: '20:00', multiplier: 20 }  // Noite
    ]
  }
};

/**
 * Gerador de cenários dinâmicos
 */
export class ScenarioGenerator {
  constructor() {
    this.dataGenerator = testDataGenerator;
  }
  
  /**
   * Gerar dados dinâmicos para cenário
   */
  generateScenarioData(scenario, userContext = {}) {
    const data = {
      user: userContext,
      session: {
        id: this.generateSessionId(),
        startTime: new Date().toISOString(),
        userAgent: this.generateUserAgent(scenario.deviceType)
      },
      dynamic: {}
    };
    
    // Gerar dados específicos do cenário
    switch (scenario.name) {
      case 'Customer Browsing':
        data.dynamic = this.generateBrowsingData();
        break;
      case 'Complete Purchase':
        data.dynamic = this.generatePurchaseData();
        break;
      case 'Inventory Management':
        data.dynamic = this.generateInventoryData();
        break;
      case 'API Integration':
        data.dynamic = this.generateApiData();
        break;
      default:
        data.dynamic = this.generateGenericData();
    }
    
    return data;
  }
  
  generateBrowsingData() {
    return {
      categories: ['Eletrônicos', 'Roupas', 'Casa e Jardim'],
      searchTerms: ['smartphone', 'notebook', 'camiseta', 'sofá'],
      priceRanges: [
        { min: 0, max: 100 },
        { min: 100, max: 500 },
        { min: 500, max: 1000 }
      ]
    };
  }
  
  generatePurchaseData() {
    return {
      customer: this.dataGenerator.generateCustomer(),
      products: Array.from({length: this.randomInt(1, 3)}, () => 
        this.dataGenerator.generateProduct()
      ),
      paymentMethod: this.randomItem(['credit_card', 'pix', 'boleto']),
      shippingAddress: this.dataGenerator.generateAddress()
    };
  }
  
  generateInventoryData() {
    return {
      products: Array.from({length: 10}, () => 
        this.dataGenerator.generateProduct()
      ),
      stockUpdates: Array.from({length: 5}, () => ({
        productId: this.randomInt(1, 1000),
        quantity: this.randomInt(10, 200),
        reason: this.randomItem(['Reposição', 'Ajuste', 'Devolução'])
      }))
    };
  }
  
  generateApiData() {
    return {
      batchSize: this.randomInt(10, 100),
      lastSync: new Date(Date.now() - this.randomInt(1, 24) * 60 * 60 * 1000).toISOString(),
      updates: Array.from({length: this.randomInt(5, 20)}, () => ({
        id: this.randomInt(1, 1000),
        field: this.randomItem(['price', 'stock', 'status']),
        value: this.randomInt(1, 1000)
      }))
    };
  }
  
  generateGenericData() {
    return {
      timestamp: new Date().toISOString(),
      randomValue: this.randomInt(1, 1000)
    };
  }
  
  generateSessionId() {
    return 'sess_' + Math.random().toString(36).substr(2, 9);
  }
  
  generateUserAgent(deviceType = 'desktop') {
    const userAgents = {
      desktop: [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
      ],
      mobile: [
        'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15',
        'Mozilla/5.0 (Android 11; Mobile; rv:68.0) Gecko/68.0 Firefox/88.0'
      ]
    };
    
    return this.randomItem(userAgents[deviceType] || userAgents.desktop);
  }
  
  randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  
  randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
  }
}

export const scenarioGenerator = new ScenarioGenerator();

export default {
  testScenarios,
  loadProfiles,
  trafficPatterns,
  scenarioGenerator
};