// Utilitários comuns para testes k6
import { check, sleep } from 'k6';
import { Rate, Trend, Counter, Gauge } from 'k6/metrics';
import { randomIntBetween, randomItem } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

// Métricas customizadas globais
export const businessTransactionRate = new Rate('business_transaction_rate');
export const businessTransactionDuration = new Trend('business_transaction_duration');
export const apiErrorRate = new Rate('api_error_rate');
export const customErrorCounter = new Counter('custom_errors');
export const activeUsersGauge = new Gauge('active_users');

/**
 * Classe para geração de dados de teste
 */
export class TestDataGenerator {
  constructor() {
    this.companies = [
      'Tech Solutions Ltda',
      'Inovação Digital S.A.',
      'Sistemas Avançados ME',
      'Consultoria Tech EIRELI',
      'Desenvolvimento Web Ltda'
    ];
    
    this.categories = [
      'Eletrônicos',
      'Roupas',
      'Casa e Jardim',
      'Esportes',
      'Livros',
      'Automóveis',
      'Saúde e Beleza',
      'Brinquedos',
      'Ferramentas',
      'Alimentação'
    ];
    
    this.productNames = [
      'Smartphone Premium',
      'Notebook Gamer',
      'Tablet Profissional',
      'Smartwatch Fitness',
      'Fone Bluetooth',
      'Câmera Digital',
      'Monitor 4K',
      'Teclado Mecânico',
      'Mouse Gamer',
      'Impressora Laser'
    ];
    
    this.firstNames = [
      'João', 'Maria', 'Pedro', 'Ana', 'Carlos', 'Lucia', 'Paulo', 'Fernanda',
      'Ricardo', 'Juliana', 'Roberto', 'Carla', 'Marcos', 'Patricia', 'Antonio'
    ];
    
    this.lastNames = [
      'Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves',
      'Pereira', 'Lima', 'Gomes', 'Costa', 'Ribeiro', 'Martins', 'Carvalho'
    ];
  }

  /**
   * Gera dados de produto aleatório
   */
  generateProduct() {
    const name = randomItem(this.productNames);
    const category = randomItem(this.categories);
    const price = randomIntBetween(10, 5000);
    const stock = randomIntBetween(0, 1000);
    
    return {
      name: `${name} ${randomIntBetween(1, 999)}`,
      description: `Descrição detalhada do produto ${name}`,
      price: price,
      categoryName: category,
      stockQuantity: stock,
      sku: `SKU${randomIntBetween(100000, 999999)}`,
      barcode: `${randomIntBetween(1000000000000, 9999999999999)}`,
      isActive: true,
      weight: randomIntBetween(100, 5000) / 100, // peso em kg
      dimensions: {
        length: randomIntBetween(10, 100),
        width: randomIntBetween(10, 100),
        height: randomIntBetween(5, 50)
      }
    };
  }

  /**
   * Gera dados de categoria aleatória
   */
  generateCategory() {
    const name = randomItem(this.categories);
    
    return {
      name: `${name} ${randomIntBetween(1, 99)}`,
      description: `Categoria para produtos de ${name.toLowerCase()}`,
      isActive: true,
      sortOrder: randomIntBetween(1, 100)
    };
  }

  /**
   * Gera dados de cliente aleatório
   */
  generateCustomer() {
    const firstName = randomItem(this.firstNames);
    const lastName = randomItem(this.lastNames);
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`;
    
    return {
      name: `${firstName} ${lastName}`,
      email: email,
      phone: `(11) 9${randomIntBetween(1000, 9999)}-${randomIntBetween(1000, 9999)}`,
      document: this.generateCPF(),
      address: {
        street: `Rua ${randomItem(['das Flores', 'dos Pássaros', 'da Paz', 'do Sol', 'da Esperança'])}`,
        number: randomIntBetween(1, 9999),
        complement: randomIntBetween(1, 10) > 7 ? `Apto ${randomIntBetween(1, 200)}` : null,
        neighborhood: randomItem(['Centro', 'Vila Nova', 'Jardim América', 'Bela Vista', 'Copacabana']),
        city: randomItem(['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Salvador', 'Brasília']),
        state: randomItem(['SP', 'RJ', 'MG', 'BA', 'DF']),
        zipCode: `${randomIntBetween(10000, 99999)}-${randomIntBetween(100, 999)}`
      },
      isActive: true
    };
  }

  /**
   * Gera dados de empresa aleatória
   */
  generateCompany() {
    const name = randomItem(this.companies);
    
    return {
      name: `${name} ${randomIntBetween(1, 999)}`,
      tradeName: name,
      document: this.generateCNPJ(),
      email: `contato@${name.toLowerCase().replace(/\s+/g, '')}.com.br`,
      phone: `(11) 3${randomIntBetween(100, 999)}-${randomIntBetween(1000, 9999)}`,
      address: {
        street: `Av. ${randomItem(['Paulista', 'Faria Lima', 'Berrini', 'Rebouças', 'Ibirapuera'])}`,
        number: randomIntBetween(100, 9999),
        complement: `Sala ${randomIntBetween(1, 2000)}`,
        neighborhood: randomItem(['Bela Vista', 'Itaim Bibi', 'Vila Olímpia', 'Pinheiros', 'Moema']),
        city: 'São Paulo',
        state: 'SP',
        zipCode: `${randomIntBetween(10000, 99999)}-${randomIntBetween(100, 999)}`
      },
      isActive: true
    };
  }

  /**
   * Gera dados de venda aleatória
   */
  generateSale(customerId, productIds = []) {
    const itemCount = randomIntBetween(1, 5);
    const items = [];
    
    for (let i = 0; i < itemCount; i++) {
      items.push({
        productId: productIds.length > 0 ? randomItem(productIds) : randomIntBetween(1, 1000),
        quantity: randomIntBetween(1, 10),
        unitPrice: randomIntBetween(10, 1000),
        discount: randomIntBetween(0, 20) // porcentagem
      });
    }
    
    return {
      customerId: customerId || randomIntBetween(1, 1000),
      items: items,
      paymentMethod: randomItem(['CREDIT_CARD', 'DEBIT_CARD', 'CASH', 'PIX', 'BANK_TRANSFER']),
      notes: randomIntBetween(1, 10) > 8 ? 'Observações da venda' : null,
      saleDate: new Date().toISOString()
    };
  }

  /**
   * Gera CPF válido
   */
  generateCPF() {
    const cpf = [];
    
    // Gera os 9 primeiros dígitos
    for (let i = 0; i < 9; i++) {
      cpf[i] = randomIntBetween(0, 9);
    }
    
    // Calcula o primeiro dígito verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += cpf[i] * (10 - i);
    }
    cpf[9] = (sum * 10) % 11;
    if (cpf[9] === 10) cpf[9] = 0;
    
    // Calcula o segundo dígito verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += cpf[i] * (11 - i);
    }
    cpf[10] = (sum * 10) % 11;
    if (cpf[10] === 10) cpf[10] = 0;
    
    return cpf.join('').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  /**
   * Gera CNPJ válido
   */
  generateCNPJ() {
    const cnpj = [];
    
    // Gera os 12 primeiros dígitos
    for (let i = 0; i < 12; i++) {
      cnpj[i] = randomIntBetween(0, 9);
    }
    
    // Calcula o primeiro dígito verificador
    const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += cnpj[i] * weights1[i];
    }
    cnpj[12] = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    
    // Calcula o segundo dígito verificador
    const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    sum = 0;
    for (let i = 0; i < 13; i++) {
      sum += cnpj[i] * weights2[i];
    }
    cnpj[13] = sum % 11 < 2 ? 0 : 11 - (sum % 11);
    
    return cnpj.join('').replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }
}

/**
 * Classe para validação de respostas
 */
export class ResponseValidator {
  /**
   * Valida resposta de API padrão
   */
  static validateApiResponse(response, expectedStatus = 200, endpoint = 'API') {
    const checks = {
      [`${endpoint} status is ${expectedStatus}`]: (r) => r.status === expectedStatus,
      [`${endpoint} response time < 5s`]: (r) => r.timings.duration < 5000,
      [`${endpoint} has valid content-type`]: (r) => 
        r.headers['Content-Type'] && r.headers['Content-Type'].includes('application/json')
    };
    
    if (expectedStatus >= 200 && expectedStatus < 300) {
      checks[`${endpoint} has response body`] = (r) => r.body && r.body.length > 0;
    }
    
    const result = check(response, checks);
    
    if (!result) {
      apiErrorRate.add(1);
      customErrorCounter.add(1);
      console.error(`❌ Falha na validação ${endpoint}: ${response.status} - ${response.body}`);
    }
    
    return result;
  }

  /**
   * Valida estrutura de resposta de lista
   */
  static validateListResponse(response, endpoint = 'List API') {
    const baseValidation = this.validateApiResponse(response, 200, endpoint);
    
    if (!baseValidation) return false;
    
    try {
      const data = JSON.parse(response.body);
      
      const listChecks = check(data, {
        [`${endpoint} has data array`]: (d) => Array.isArray(d.data),
        [`${endpoint} has pagination info`]: (d) => 
          d.totalCount !== undefined && d.pageSize !== undefined && d.currentPage !== undefined
      });
      
      return listChecks;
    } catch (e) {
      console.error(`❌ Erro ao validar resposta de lista ${endpoint}:`, e);
      return false;
    }
  }

  /**
   * Valida resposta de criação
   */
  static validateCreateResponse(response, endpoint = 'Create API') {
    const baseValidation = this.validateApiResponse(response, 201, endpoint);
    
    if (!baseValidation) return false;
    
    try {
      const data = JSON.parse(response.body);
      
      const createChecks = check(data, {
        [`${endpoint} has id`]: (d) => d.id !== undefined && d.id > 0,
        [`${endpoint} has created timestamp`]: (d) => d.createdAt !== undefined
      });
      
      return createChecks;
    } catch (e) {
      console.error(`❌ Erro ao validar resposta de criação ${endpoint}:`, e);
      return false;
    }
  }

  /**
   * Valida resposta de erro
   */
  static validateErrorResponse(response, expectedStatus, endpoint = 'API') {
    const errorChecks = check(response, {
      [`${endpoint} error status is ${expectedStatus}`]: (r) => r.status === expectedStatus,
      [`${endpoint} error response time < 3s`]: (r) => r.timings.duration < 3000,
      [`${endpoint} has error message`]: (r) => {
        try {
          const data = JSON.parse(r.body);
          return data.message || data.error || data.errors;
        } catch (e) {
          return false;
        }
      }
    });
    
    return errorChecks;
  }
}

/**
 * Classe para métricas de negócio
 */
export class BusinessMetrics {
  /**
   * Registra transação de negócio
   */
  static recordBusinessTransaction(name, duration, success = true) {
    businessTransactionDuration.add(duration, { transaction: name });
    businessTransactionRate.add(success, { transaction: name });
    
    if (!success) {
      customErrorCounter.add(1, { transaction: name });
    }
  }

  /**
   * Atualiza contador de usuários ativos
   */
  static updateActiveUsers(count) {
    activeUsersGauge.add(count);
  }

  /**
   * Registra erro customizado
   */
  static recordError(errorType, endpoint = 'unknown') {
    customErrorCounter.add(1, { error_type: errorType, endpoint: endpoint });
    apiErrorRate.add(1, { endpoint: endpoint });
  }
}

/**
 * Utilitários gerais
 */
export class Utils {
  /**
   * Sleep com variação aleatória
   */
  static randomSleep(min = 1, max = 3) {
    const sleepTime = randomIntBetween(min, max);
    sleep(sleepTime);
    return sleepTime;
  }

  /**
   * Retry com backoff exponencial
   */
  static async retryWithBackoff(fn, maxRetries = 3, initialDelay = 1000) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        
        if (attempt === maxRetries) {
          throw lastError;
        }
        
        const delay = initialDelay * Math.pow(2, attempt - 1);
        console.log(`Tentativa ${attempt} falhou, tentando novamente em ${delay}ms...`);
        sleep(delay / 1000);
      }
    }
  }

  /**
   * Formatar duração em formato legível
   */
  static formatDuration(milliseconds) {
    if (milliseconds < 1000) {
      return `${milliseconds.toFixed(0)}ms`;
    } else if (milliseconds < 60000) {
      return `${(milliseconds / 1000).toFixed(2)}s`;
    } else {
      const minutes = Math.floor(milliseconds / 60000);
      const seconds = ((milliseconds % 60000) / 1000).toFixed(0);
      return `${minutes}m ${seconds}s`;
    }
  }

  /**
   * Gerar ID único
   */
  static generateUniqueId() {
    return `${Date.now()}-${randomIntBetween(1000, 9999)}`;
  }

  /**
   * Validar email
   */
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validar CPF
   */
  static isValidCPF(cpf) {
    cpf = cpf.replace(/[^\d]/g, '');
    
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
      return false;
    }
    
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cpf[i]) * (10 - i);
    }
    let digit1 = (sum * 10) % 11;
    if (digit1 === 10) digit1 = 0;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cpf[i]) * (11 - i);
    }
    let digit2 = (sum * 10) % 11;
    if (digit2 === 10) digit2 = 0;
    
    return parseInt(cpf[9]) === digit1 && parseInt(cpf[10]) === digit2;
  }

  /**
   * Log estruturado
   */
  static log(level, message, data = {}) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level: level.toUpperCase(),
      message,
      ...data
    };
    
    console.log(JSON.stringify(logEntry));
  }
}

// Instância global do gerador de dados
export const dataGenerator = new TestDataGenerator();