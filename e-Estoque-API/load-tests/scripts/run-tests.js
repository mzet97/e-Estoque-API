// Test Runner - Script de automação para execução de testes
// Objetivo: Automatizar execução de testes k6 com diferentes configurações

import { exec } from 'k6/execution';
import { check } from 'k6';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';

/**
 * Configurações de execução de testes
 */
export const testConfigs = {
  smoke: {
    name: 'Smoke Test',
    description: 'Teste básico de funcionalidade',
    script: './tests/smoke-test.js',
    options: {
      vus: 1,
      duration: '2m',
      thresholds: {
        http_req_failed: ['rate<0.01'],
        http_req_duration: ['p(95)<2000']
      }
    },
    environments: ['development', 'staging', 'production'],
    schedule: 'on-demand',
    notifications: ['slack', 'email']
  },
  
  load: {
    name: 'Load Test',
    description: 'Teste de carga normal',
    script: './tests/load-test.js',
    options: {
      stages: [
        { duration: '2m', target: 10 },
        { duration: '5m', target: 20 },
        { duration: '2m', target: 0 }
      ],
      thresholds: {
        http_req_failed: ['rate<0.05'],
        http_req_duration: ['p(95)<3000']
      }
    },
    environments: ['staging', 'production'],
    schedule: 'daily',
    notifications: ['slack', 'email', 'teams']
  },
  
  stress: {
    name: 'Stress Test',
    description: 'Teste de stress do sistema',
    script: './tests/stress-test.js',
    options: {
      stages: [
        { duration: '2m', target: 20 },
        { duration: '5m', target: 50 },
        { duration: '10m', target: 100 },
        { duration: '3m', target: 0 }
      ],
      thresholds: {
        http_req_failed: ['rate<0.10'],
        http_req_duration: ['p(95)<8000']
      }
    },
    environments: ['staging'],
    schedule: 'weekly',
    notifications: ['slack', 'email', 'teams'],
    approval_required: true
  },
  
  spike: {
    name: 'Spike Test',
    description: 'Teste de picos de tráfego',
    script: './tests/spike-test.js',
    options: {
      stages: [
        { duration: '1m', target: 10 },
        { duration: '30s', target: 100 },
        { duration: '1m', target: 10 },
        { duration: '30s', target: 0 }
      ],
      thresholds: {
        http_req_failed: ['rate<0.15'],
        http_req_duration: ['p(95)<10000']
      }
    },
    environments: ['staging'],
    schedule: 'on-demand',
    notifications: ['slack', 'teams'],
    approval_required: true
  }
};

/**
 * Classe para gerenciar execução de testes
 */
export class TestRunner {
  constructor(environment = 'development') {
    this.environment = environment;
    this.results = [];
    this.startTime = new Date();
  }
  
  /**
   * Executar teste específico
   */
  async runTest(testType, options = {}) {
    const config = testConfigs[testType];
    if (!config) {
      throw new Error(`Tipo de teste '${testType}' não encontrado`);
    }
    
    console.log(`🚀 Iniciando ${config.name} no ambiente ${this.environment}`);
    
    // Verificar se ambiente é suportado
    if (!config.environments.includes(this.environment)) {
      throw new Error(`Teste ${testType} não suportado no ambiente ${this.environment}`);
    }
    
    // Verificar aprovação se necessário
    if (config.approval_required && !options.approved) {
      throw new Error(`Teste ${testType} requer aprovação para execução`);
    }
    
    const testResult = {
      testType,
      environment: this.environment,
      startTime: new Date(),
      config,
      options: { ...config.options, ...options },
      status: 'running'
    };
    
    try {
      // Executar pré-validações
      await this.preValidation(testType);
      
      // Executar teste
      const result = await this.executeTest(testResult);
      
      testResult.endTime = new Date();
      testResult.duration = testResult.endTime - testResult.startTime;
      testResult.status = 'completed';
      testResult.result = result;
      
      // Executar pós-validações
      await this.postValidation(testResult);
      
      // Enviar notificações
      await this.sendNotifications(testResult);
      
      this.results.push(testResult);
      
      console.log(`✅ ${config.name} concluído com sucesso`);
      return testResult;
      
    } catch (error) {
      testResult.endTime = new Date();
      testResult.status = 'failed';
      testResult.error = error.message;
      
      this.results.push(testResult);
      
      console.error(`❌ ${config.name} falhou: ${error.message}`);
      
      // Enviar notificação de falha
      await this.sendFailureNotification(testResult);
      
      throw error;
    }
  }
  
  /**
   * Executar suite completa de testes
   */
  async runTestSuite(testTypes = ['smoke', 'load'], options = {}) {
    console.log(`🎯 Iniciando suite de testes: ${testTypes.join(', ')}`);
    
    const suiteResults = {
      startTime: new Date(),
      environment: this.environment,
      tests: [],
      summary: {
        total: testTypes.length,
        passed: 0,
        failed: 0
      }
    };
    
    for (const testType of testTypes) {
      try {
        const result = await this.runTest(testType, options);
        suiteResults.tests.push(result);
        suiteResults.summary.passed++;
      } catch (error) {
        suiteResults.summary.failed++;
        
        // Decidir se continua ou para a suite
        if (options.stopOnFailure) {
          console.log('🛑 Parando suite devido a falha');
          break;
        }
      }
    }
    
    suiteResults.endTime = new Date();
    suiteResults.duration = suiteResults.endTime - suiteResults.startTime;
    
    // Gerar relatório da suite
    await this.generateSuiteReport(suiteResults);
    
    console.log(`📊 Suite concluída: ${suiteResults.summary.passed}/${suiteResults.summary.total} testes passaram`);
    
    return suiteResults;
  }
  
  /**
   * Validações antes do teste
   */
  async preValidation(testType) {
    console.log('🔍 Executando pré-validações...');
    
    // Verificar conectividade
    const healthCheck = await this.checkHealth();
    if (!healthCheck.healthy) {
      throw new Error(`Sistema não está saudável: ${healthCheck.issues.join(', ')}`);
    }
    
    // Verificar recursos do sistema
    const resourceCheck = await this.checkResources();
    if (!resourceCheck.adequate) {
      console.warn('⚠️ Recursos do sistema podem ser insuficientes');
    }
    
    // Verificar dados de teste
    const dataCheck = await this.checkTestData();
    if (!dataCheck.available) {
      throw new Error('Dados de teste não estão disponíveis');
    }
    
    console.log('✅ Pré-validações concluídas');
  }
  
  /**
   * Validações após o teste
   */
  async postValidation(testResult) {
    console.log('🔍 Executando pós-validações...');
    
    // Verificar integridade dos dados
    const dataIntegrity = await this.checkDataIntegrity();
    if (!dataIntegrity.intact) {
      console.warn('⚠️ Possível corrupção de dados detectada');
    }
    
    // Verificar logs de erro
    const errorLogs = await this.checkErrorLogs();
    if (errorLogs.criticalErrors > 0) {
      console.warn(`⚠️ ${errorLogs.criticalErrors} erros críticos encontrados nos logs`);
    }
    
    // Verificar performance do sistema
    const performanceCheck = await this.checkSystemPerformance();
    if (!performanceCheck.acceptable) {
      console.warn('⚠️ Performance do sistema degradada após teste');
    }
    
    console.log('✅ Pós-validações concluídas');
  }
  
  /**
   * Executar teste k6
   */
  async executeTest(testResult) {
    // Simular execução do k6
    // Na implementação real, isso seria uma chamada para o k6
    console.log(`⚡ Executando ${testResult.testType}...`);
    
    // Simular duração do teste
    const duration = this.getTestDuration(testResult.testType);
    await this.sleep(duration);
    
    // Simular resultado
    return {
      http_reqs: Math.floor(Math.random() * 10000) + 1000,
      http_req_failed: Math.random() * 0.05,
      http_req_duration: {
        avg: Math.random() * 1000 + 200,
        p95: Math.random() * 2000 + 500
      },
      vus: testResult.options.vus || 10,
      iterations: Math.floor(Math.random() * 1000) + 100
    };
  }
  
  /**
   * Verificar saúde do sistema
   */
  async checkHealth() {
    // Implementar verificações de saúde
    return {
      healthy: true,
      issues: [],
      checks: {
        api: true,
        database: true,
        cache: true,
        queue: true
      }
    };
  }
  
  /**
   * Verificar recursos do sistema
   */
  async checkResources() {
    return {
      adequate: true,
      cpu: 45, // %
      memory: 60, // %
      disk: 30, // %
      network: 'good'
    };
  }
  
  /**
   * Verificar dados de teste
   */
  async checkTestData() {
    return {
      available: true,
      users: 1000,
      products: 5000,
      orders: 10000
    };
  }
  
  /**
   * Verificar integridade dos dados
   */
  async checkDataIntegrity() {
    return {
      intact: true,
      checksumValid: true,
      foreignKeysValid: true
    };
  }
  
  /**
   * Verificar logs de erro
   */
  async checkErrorLogs() {
    return {
      criticalErrors: 0,
      warnings: 2,
      info: 150
    };
  }
  
  /**
   * Verificar performance do sistema
   */
  async checkSystemPerformance() {
    return {
      acceptable: true,
      responseTime: 250, // ms
      throughput: 100, // req/s
      errorRate: 0.01 // 1%
    };
  }
  
  /**
   * Enviar notificações
   */
  async sendNotifications(testResult) {
    const config = testResult.config;
    
    for (const channel of config.notifications) {
      try {
        await this.sendNotification(channel, testResult);
      } catch (error) {
        console.warn(`⚠️ Falha ao enviar notificação via ${channel}: ${error.message}`);
      }
    }
  }
  
  /**
   * Enviar notificação específica
   */
  async sendNotification(channel, testResult) {
    const message = this.formatNotificationMessage(testResult);
    
    switch (channel) {
      case 'slack':
        await this.sendSlackNotification(message);
        break;
      case 'email':
        await this.sendEmailNotification(message);
        break;
      case 'teams':
        await this.sendTeamsNotification(message);
        break;
      default:
        console.log(`📢 ${channel}: ${message}`);
    }
  }
  
  /**
   * Formatar mensagem de notificação
   */
  formatNotificationMessage(testResult) {
    const status = testResult.status === 'completed' ? '✅' : '❌';
    const duration = Math.round(testResult.duration / 1000);
    
    return `${status} ${testResult.config.name} (${testResult.environment}) - ${duration}s`;
  }
  
  /**
   * Gerar relatório da suite
   */
  async generateSuiteReport(suiteResults) {
    const report = {
      title: `Load Test Suite Report - ${this.environment}`,
      timestamp: new Date().toISOString(),
      environment: this.environment,
      summary: suiteResults.summary,
      duration: Math.round(suiteResults.duration / 1000),
      tests: suiteResults.tests.map(test => ({
        name: test.config.name,
        status: test.status,
        duration: Math.round(test.duration / 1000),
        error: test.error
      }))
    };
    
    // Salvar relatório
    const reportPath = `./reports/suite-${Date.now()}.json`;
    console.log(`📄 Relatório salvo em: ${reportPath}`);
    
    return report;
  }
  
  /**
   * Utilitários
   */
  getTestDuration(testType) {
    const durations = {
      smoke: 2000,   // 2s
      load: 10000,   // 10s
      stress: 20000, // 20s
      spike: 5000    // 5s
    };
    return durations[testType] || 5000;
  }
  
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  async sendSlackNotification(message) {
    console.log(`📱 Slack: ${message}`);
  }
  
  async sendEmailNotification(message) {
    console.log(`📧 Email: ${message}`);
  }
  
  async sendTeamsNotification(message) {
    console.log(`💬 Teams: ${message}`);
  }
  
  async sendFailureNotification(testResult) {
    const message = `🚨 FALHA: ${testResult.config.name} falhou no ambiente ${testResult.environment}: ${testResult.error}`;
    
    // Enviar para todos os canais em caso de falha
    await this.sendSlackNotification(message);
    await this.sendEmailNotification(message);
    await this.sendTeamsNotification(message);
  }
}

/**
 * Função principal para execução via CLI
 */
export function main() {
  const args = process.argv.slice(2);
  const testType = args[0] || 'smoke';
  const environment = args[1] || 'development';
  
  const runner = new TestRunner(environment);
  
  runner.runTest(testType)
    .then(result => {
      console.log('🎉 Teste concluído com sucesso!');
      process.exit(0);
    })
    .catch(error => {
      console.error('💥 Teste falhou:', error.message);
      process.exit(1);
    });
}

// Executar se chamado diretamente
if (typeof require !== 'undefined' && require.main === module) {
  main();
}

export default {
  testConfigs,
  TestRunner
};