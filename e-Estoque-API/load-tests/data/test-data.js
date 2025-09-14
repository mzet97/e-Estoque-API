// Test Data Generator - Gerador de dados de teste
// Objetivo: Fornecer dados consistentes e realistas para todos os tipos de teste

export class TestDataGenerator {
  constructor() {
    this.sequences = {
      productId: 1,
      categoryId: 1,
      customerId: 1,
      companyId: 1,
      orderId: 1
    };
    
    this.categories = [
      'Eletrônicos', 'Roupas', 'Casa e Jardim', 'Esportes', 'Livros',
      'Beleza', 'Automotivo', 'Ferramentas', 'Brinquedos', 'Saúde'
    ];
    
    this.brands = [
      'TechCorp', 'StyleBrand', 'HomePlus', 'SportMax', 'BookWorld',
      'BeautyPro', 'AutoParts', 'ToolMaster', 'PlayTime', 'HealthCare'
    ];
    
    this.firstNames = [
      'João', 'Maria', 'Pedro', 'Ana', 'Carlos', 'Lucia', 'Fernando', 'Carla',
      'Roberto', 'Patricia', 'Ricardo', 'Sandra', 'Antonio', 'Monica', 'Jose'
    ];
    
    this.lastNames = [
      'Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira',
      'Alves', 'Pereira', 'Lima', 'Gomes', 'Costa', 'Ribeiro', 'Martins'
    ];
    
    this.companies = [
      'Tech Solutions Ltda', 'Comercial ABC', 'Distribuidora XYZ',
      'Indústria Nacional', 'Serviços Gerais', 'Logística Express',
      'Varejo Premium', 'Atacado Brasil', 'Importadora Global'
    ];
    
    this.cities = [
      'São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Salvador',
      'Brasília', 'Fortaleza', 'Curitiba', 'Recife', 'Porto Alegre'
    ];
    
    this.states = [
      'SP', 'RJ', 'MG', 'BA', 'DF', 'CE', 'PR', 'PE', 'RS'
    ];
  }
  
  /**
   * Gerar produto realista
   */
  generateProduct(options = {}) {
    const category = options.category || this.randomItem(this.categories);
    const brand = options.brand || this.randomItem(this.brands);
    const productId = options.id || this.sequences.productId++;
    
    return {
      id: productId,
      name: `${brand} ${category} ${this.randomInt(100, 999)}`,
      description: this.generateProductDescription(category),
      category: category,
      brand: brand,
      sku: `SKU${productId.toString().padStart(6, '0')}`,
      barcode: this.generateBarcode(),
      price: this.randomDecimal(10, 1000, 2),
      cost: this.randomDecimal(5, 500, 2),
      stock: this.randomInt(0, 1000),
      minStock: this.randomInt(5, 50),
      maxStock: this.randomInt(500, 2000),
      weight: this.randomDecimal(0.1, 50, 3),
      dimensions: {
        length: this.randomDecimal(1, 100, 2),
        width: this.randomDecimal(1, 100, 2),
        height: this.randomDecimal(1, 100, 2)
      },
      status: this.randomItem(['active', 'inactive', 'discontinued']),
      tags: this.generateTags(category),
      supplier: {
        id: this.randomInt(1, 100),
        name: this.randomItem(this.companies),
        contact: this.generateEmail()
      },
      createdAt: this.randomDate(-365, 0),
      updatedAt: this.randomDate(-30, 0)
    };
  }
  
  /**
   * Gerar categoria
   */
  generateCategory(options = {}) {
    const categoryId = options.id || this.sequences.categoryId++;
    const name = options.name || this.randomItem(this.categories);
    
    return {
      id: categoryId,
      name: name,
      description: `Categoria de produtos ${name.toLowerCase()}`,
      parentId: options.parentId || (this.randomBool(0.3) ? this.randomInt(1, 10) : null),
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      image: `https://example.com/images/categories/${name.toLowerCase()}.jpg`,
      status: this.randomItem(['active', 'inactive']),
      sortOrder: this.randomInt(1, 100),
      metadata: {
        seoTitle: `${name} - Loja Online`,
        seoDescription: `Encontre os melhores produtos de ${name.toLowerCase()} em nossa loja`,
        keywords: this.generateTags(name)
      },
      createdAt: this.randomDate(-365, 0),
      updatedAt: this.randomDate(-30, 0)
    };
  }
  
  /**
   * Gerar cliente
   */
  generateCustomer(options = {}) {
    const customerId = options.id || this.sequences.customerId++;
    const firstName = this.randomItem(this.firstNames);
    const lastName = this.randomItem(this.lastNames);
    const fullName = `${firstName} ${lastName}`;
    
    return {
      id: customerId,
      firstName: firstName,
      lastName: lastName,
      fullName: fullName,
      email: this.generateEmail(firstName, lastName),
      phone: this.generatePhone(),
      document: this.generateCPF(),
      birthDate: this.randomDate(-18250, -6570), // 18-50 anos
      gender: this.randomItem(['M', 'F', 'O']),
      status: this.randomItem(['active', 'inactive', 'blocked']),
      customerType: this.randomItem(['individual', 'business']),
      address: this.generateAddress(),
      preferences: {
        newsletter: this.randomBool(0.7),
        sms: this.randomBool(0.4),
        language: 'pt-BR',
        currency: 'BRL'
      },
      stats: {
        totalOrders: this.randomInt(0, 50),
        totalSpent: this.randomDecimal(0, 10000, 2),
        averageOrderValue: this.randomDecimal(50, 500, 2),
        lastOrderDate: this.randomDate(-90, 0)
      },
      createdAt: this.randomDate(-730, 0),
      updatedAt: this.randomDate(-7, 0)
    };
  }
  
  /**
   * Gerar empresa
   */
  generateCompany(options = {}) {
    const companyId = options.id || this.sequences.companyId++;
    const name = options.name || this.randomItem(this.companies);
    
    return {
      id: companyId,
      name: name,
      tradeName: name,
      document: this.generateCNPJ(),
      email: this.generateEmail('contato', name.split(' ')[0].toLowerCase()),
      phone: this.generatePhone(),
      website: `https://www.${name.split(' ')[0].toLowerCase()}.com.br`,
      industry: this.randomItem([
        'Tecnologia', 'Varejo', 'Indústria', 'Serviços', 'Logística',
        'Alimentação', 'Saúde', 'Educação', 'Construção', 'Agricultura'
      ]),
      size: this.randomItem(['micro', 'pequena', 'media', 'grande']),
      status: this.randomItem(['active', 'inactive', 'pending']),
      address: this.generateAddress(),
      contact: {
        name: `${this.randomItem(this.firstNames)} ${this.randomItem(this.lastNames)}`,
        position: this.randomItem(['Gerente', 'Diretor', 'Coordenador', 'Supervisor']),
        email: this.generateEmail(),
        phone: this.generatePhone()
      },
      financial: {
        creditLimit: this.randomDecimal(1000, 100000, 2),
        paymentTerms: this.randomInt(15, 60),
        discount: this.randomDecimal(0, 15, 2)
      },
      createdAt: this.randomDate(-1095, 0),
      updatedAt: this.randomDate(-30, 0)
    };
  }
  
  /**
   * Gerar pedido
   */
  generateOrder(customerId = null, options = {}) {
    const orderId = options.id || this.sequences.orderId++;
    const itemCount = this.randomInt(1, 10);
    const items = [];
    let subtotal = 0;
    
    for (let i = 0; i < itemCount; i++) {
      const item = this.generateOrderItem();
      items.push(item);
      subtotal += item.total;
    }
    
    const shipping = this.randomDecimal(0, 50, 2);
    const tax = subtotal * 0.1; // 10% de imposto
    const discount = this.randomDecimal(0, subtotal * 0.2, 2);
    const total = subtotal + shipping + tax - discount;
    
    return {
      id: orderId,
      number: `ORD${orderId.toString().padStart(8, '0')}`,
      customerId: customerId || this.randomInt(1, 1000),
      status: this.randomItem([
        'pending', 'confirmed', 'processing', 'shipped', 
        'delivered', 'cancelled', 'returned'
      ]),
      items: items,
      summary: {
        itemCount: itemCount,
        subtotal: subtotal,
        shipping: shipping,
        tax: tax,
        discount: discount,
        total: total
      },
      payment: {
        method: this.randomItem(['credit_card', 'debit_card', 'pix', 'boleto', 'transfer']),
        status: this.randomItem(['pending', 'paid', 'failed', 'refunded']),
        installments: this.randomInt(1, 12)
      },
      shipping: {
        method: this.randomItem(['standard', 'express', 'same_day', 'pickup']),
        address: this.generateAddress(),
        trackingCode: this.generateTrackingCode(),
        estimatedDelivery: this.randomDate(1, 15)
      },
      dates: {
        createdAt: this.randomDate(-30, 0),
        confirmedAt: this.randomDate(-25, 0),
        shippedAt: this.randomDate(-20, 0),
        deliveredAt: this.randomDate(-15, 0)
      }
    };
  }
  
  /**
   * Gerar item de pedido
   */
  generateOrderItem() {
    const quantity = this.randomInt(1, 5);
    const unitPrice = this.randomDecimal(10, 500, 2);
    const total = quantity * unitPrice;
    
    return {
      productId: this.randomInt(1, 1000),
      sku: `SKU${this.randomInt(100000, 999999)}`,
      name: `Produto ${this.randomInt(1, 1000)}`,
      quantity: quantity,
      unitPrice: unitPrice,
      total: total,
      discount: this.randomDecimal(0, total * 0.1, 2)
    };
  }
  
  /**
   * Gerar endereço
   */
  generateAddress() {
    const cityIndex = this.randomInt(0, this.cities.length - 1);
    
    return {
      street: `Rua ${this.randomItem(['das Flores', 'do Comércio', 'Principal', 'da Paz', 'dos Trabalhadores'])}`,
      number: this.randomInt(1, 9999).toString(),
      complement: this.randomBool(0.3) ? `Apto ${this.randomInt(1, 200)}` : null,
      neighborhood: `Bairro ${this.randomItem(['Centro', 'Industrial', 'Residencial', 'Comercial'])}`,
      city: this.cities[cityIndex],
      state: this.states[cityIndex],
      zipCode: this.generateZipCode(),
      country: 'Brasil'
    };
  }
  
  /**
   * Gerar descrição de produto
   */
  generateProductDescription(category) {
    const descriptions = {
      'Eletrônicos': 'Produto eletrônico de alta qualidade com tecnologia avançada e design moderno.',
      'Roupas': 'Peça de vestuário confortável e elegante, ideal para diversas ocasiões.',
      'Casa e Jardim': 'Item essencial para casa e jardim, combinando funcionalidade e estilo.',
      'Esportes': 'Equipamento esportivo profissional para melhor performance e segurança.',
      'Livros': 'Obra literária envolvente que proporciona conhecimento e entretenimento.'
    };
    
    return descriptions[category] || 'Produto de excelente qualidade e durabilidade.';
  }
  
  /**
   * Gerar tags
   */
  generateTags(category) {
    const tagSets = {
      'Eletrônicos': ['tecnologia', 'digital', 'inovação', 'qualidade'],
      'Roupas': ['moda', 'estilo', 'conforto', 'tendência'],
      'Casa e Jardim': ['decoração', 'funcional', 'design', 'praticidade'],
      'Esportes': ['performance', 'resistência', 'profissional', 'segurança'],
      'Livros': ['conhecimento', 'cultura', 'educação', 'entretenimento']
    };
    
    const tags = tagSets[category] || ['qualidade', 'durabilidade', 'confiança'];
    return this.shuffleArray([...tags]).slice(0, this.randomInt(2, 4));
  }
  
  /**
   * Gerar email
   */
  generateEmail(firstName = null, lastName = null) {
    const domains = ['gmail.com', 'hotmail.com', 'yahoo.com.br', 'outlook.com', 'empresa.com.br'];
    const first = firstName || this.randomItem(this.firstNames).toLowerCase();
    const last = lastName || this.randomItem(this.lastNames).toLowerCase();
    const domain = this.randomItem(domains);
    
    const formats = [
      `${first}.${last}@${domain}`,
      `${first}${last}@${domain}`,
      `${first}${this.randomInt(1, 999)}@${domain}`,
      `${first.charAt(0)}${last}@${domain}`
    ];
    
    return this.randomItem(formats);
  }
  
  /**
   * Gerar telefone
   */
  generatePhone() {
    const ddd = this.randomInt(11, 99);
    const number = this.randomInt(90000000, 99999999);
    return `(${ddd}) 9${number}`;
  }
  
  /**
   * Gerar CPF
   */
  generateCPF() {
    const cpf = Array.from({length: 9}, () => this.randomInt(0, 9));
    
    // Calcular dígitos verificadores
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += cpf[i] * (10 - i);
    }
    cpf[9] = (11 - (sum % 11)) % 10;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += cpf[i] * (11 - i);
    }
    cpf[10] = (11 - (sum % 11)) % 10;
    
    return cpf.join('').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
  
  /**
   * Gerar CNPJ
   */
  generateCNPJ() {
    const cnpj = Array.from({length: 12}, () => this.randomInt(0, 9));
    
    // Calcular dígitos verificadores
    const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += cnpj[i] * weights1[i];
    }
    cnpj[12] = (11 - (sum % 11)) % 10;
    
    sum = 0;
    for (let i = 0; i < 13; i++) {
      sum += cnpj[i] * weights2[i];
    }
    cnpj[13] = (11 - (sum % 11)) % 10;
    
    return cnpj.join('').replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }
  
  /**
   * Gerar CEP
   */
  generateZipCode() {
    return `${this.randomInt(10000, 99999)}-${this.randomInt(100, 999)}`;
  }
  
  /**
   * Gerar código de barras
   */
  generateBarcode() {
    return Array.from({length: 13}, () => this.randomInt(0, 9)).join('');
  }
  
  /**
   * Gerar código de rastreamento
   */
  generateTrackingCode() {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const code = Array.from({length: 2}, () => letters[this.randomInt(0, 25)]).join('') +
                 Array.from({length: 9}, () => this.randomInt(0, 9)).join('') +
                 Array.from({length: 2}, () => letters[this.randomInt(0, 25)]).join('');
    return code;
  }
  
  /**
   * Gerar data aleatória
   */
  randomDate(minDaysFromNow, maxDaysFromNow) {
    const now = new Date();
    const minDate = new Date(now.getTime() + minDaysFromNow * 24 * 60 * 60 * 1000);
    const maxDate = new Date(now.getTime() + maxDaysFromNow * 24 * 60 * 60 * 1000);
    const randomTime = minDate.getTime() + Math.random() * (maxDate.getTime() - minDate.getTime());
    return new Date(randomTime).toISOString();
  }
  
  /**
   * Utilitários
   */
  randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  
  randomDecimal(min, max, decimals = 2) {
    const value = Math.random() * (max - min) + min;
    return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
  }
  
  randomBool(probability = 0.5) {
    return Math.random() < probability;
  }
  
  randomItem(array) {
    return array[Math.floor(Math.random() * array.length)];
  }
  
  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
  
  /**
   * Gerar conjunto de dados para teste
   */
  generateTestDataSet(options = {}) {
    const {
      products = 100,
      categories = 20,
      customers = 50,
      companies = 10,
      orders = 30
    } = options;
    
    console.log(`Gerando conjunto de dados: ${products} produtos, ${categories} categorias, ${customers} clientes, ${companies} empresas, ${orders} pedidos`);
    
    const dataSet = {
      products: [],
      categories: [],
      customers: [],
      companies: [],
      orders: []
    };
    
    // Gerar categorias primeiro
    for (let i = 0; i < categories; i++) {
      dataSet.categories.push(this.generateCategory());
    }
    
    // Gerar produtos
    for (let i = 0; i < products; i++) {
      const category = this.randomItem(dataSet.categories);
      dataSet.products.push(this.generateProduct({ category: category.name }));
    }
    
    // Gerar clientes
    for (let i = 0; i < customers; i++) {
      dataSet.customers.push(this.generateCustomer());
    }
    
    // Gerar empresas
    for (let i = 0; i < companies; i++) {
      dataSet.companies.push(this.generateCompany());
    }
    
    // Gerar pedidos
    for (let i = 0; i < orders; i++) {
      const customer = this.randomItem(dataSet.customers);
      dataSet.orders.push(this.generateOrder(customer.id));
    }
    
    return dataSet;
  }
  
  /**
   * Resetar sequências
   */
  resetSequences() {
    this.sequences = {
      productId: 1,
      categoryId: 1,
      customerId: 1,
      companyId: 1,
      orderId: 1
    };
  }
}

// Exportar instância padrão
export const testDataGenerator = new TestDataGenerator();

// Exportar dados pré-definidos para testes rápidos
export const quickTestData = {
  users: [
    {
      username: 'admin@eestoque.com',
      password: 'Admin123!',
      role: 'admin',
      permissions: ['read', 'write', 'delete', 'admin']
    },
    {
      username: 'manager@eestoque.com',
      password: 'Manager123!',
      role: 'manager',
      permissions: ['read', 'write']
    },
    {
      username: 'user@eestoque.com',
      password: 'User123!',
      role: 'user',
      permissions: ['read']
    }
  ],
  
  endpoints: {
    products: '/api/products',
    categories: '/api/categories',
    customers: '/api/customers',
    companies: '/api/companies',
    orders: '/api/orders',
    auth: '/api/auth',
    health: '/health'
  },
  
  scenarios: {
    smoke: {
      users: 1,
      duration: '1m',
      description: 'Verificação básica de funcionalidade'
    },
    load: {
      users: 20,
      duration: '10m',
      description: 'Teste de carga normal'
    },
    stress: {
      users: 100,
      duration: '15m',
      description: 'Teste de stress com alta carga'
    },
    spike: {
      users: 50,
      spikeTo: 200,
      duration: '5m',
      description: 'Teste de picos súbitos'
    }
  }
};

export default TestDataGenerator;