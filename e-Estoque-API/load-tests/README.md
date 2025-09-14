# 🚀 K6 Load Testing Environment

## Visão Geral

Este ambiente de testes de carga foi configurado para o sistema e-Estoque-API utilizando K6, uma ferramenta moderna de teste de performance. O ambiente oferece testes escaláveis, reproduzíveis e automatizados para diferentes cenários de carga.

## 📁 Estrutura do Projeto

```
load-tests/
├── tests/                    # Scripts de teste por tipo
│   ├── smoke-test.js         # Testes de smoke (verificação básica)
│   ├── load-test.js          # Testes de carga normal
│   ├── stress-test.js        # Testes de stress (sobrecarga)
│   └── spike-test.js         # Testes de spike (picos de tráfego)
├── scripts/                  # Scripts utilitários e base
│   ├── auth.js               # Autenticação e gerenciamento de tokens
│   ├── utils.js              # Utilitários comuns
│   ├── base-test.js          # Configurações base para testes
│   ├── run-tests.js          # Script de automação Node.js
│   └── run-local.ps1         # Script PowerShell para execução local
├── config/                   # Configurações
│   ├── k6.config.js          # Configurações principais do K6
│   └── metrics.js            # Métricas customizadas e thresholds
├── data/                     # Dados de teste
│   ├── test-data.js          # Gerador de dados de teste
│   └── scenarios.js          # Cenários predefinidos
├── environments/             # Configurações por ambiente
│   ├── development.js        # Ambiente de desenvolvimento
│   ├── staging.js            # Ambiente de staging
│   └── production.js         # Ambiente de produção
├── ci/                       # Configurações de CI/CD
│   ├── github-actions.yml    # Workflow GitHub Actions
│   ├── azure-pipelines.yml   # Pipeline Azure DevOps
│   └── Jenkinsfile           # Pipeline Jenkins
├── reports/                  # Relatórios gerados (criado automaticamente)
├── logs/                     # Logs de execução (criado automaticamente)
└── README.md                 # Este arquivo
```

## 🛠️ Pré-requisitos

### Obrigatórios
- **K6**: Ferramenta de teste de carga
  ```bash
  # Windows (via Chocolatey)
  choco install k6
  
  # Windows (via winget)
  winget install k6
  
  # macOS (via Homebrew)
  brew install k6
  
  # Linux (via package manager)
  sudo apt-get install k6
  ```

### Opcionais
- **Node.js**: Para relatórios HTML e scripts de automação
- **PowerShell**: Para execução local no Windows
- **Git**: Para versionamento e CI/CD

## 🚀 Início Rápido

### 1. Verificar Instalação
```bash
k6 version
```

### 2. Executar Primeiro Teste
```bash
# Teste de smoke básico
k6 run tests/smoke-test.js

# Teste com ambiente específico
k6 run --env ENVIRONMENT=development tests/smoke-test.js
```

### 3. Execução Local (Windows)
```powershell
# Teste básico
.\scripts\run-local.ps1 -TestType smoke

# Teste com configurações customizadas
.\scripts\run-local.ps1 -TestType load -Environment staging -Duration "10m" -VirtualUsers 50
```

## 📊 Tipos de Teste

### 🔍 Smoke Test
**Objetivo**: Verificação básica de funcionalidade
- **VUs**: 1-5 usuários
- **Duração**: 1-2 minutos
- **Uso**: Validação após deploy, verificação de regressão

```bash
k6 run tests/smoke-test.js
```

### ⚖️ Load Test
**Objetivo**: Teste de carga normal esperada
- **VUs**: 10-100 usuários
- **Duração**: 5-30 minutos
- **Uso**: Validação de performance em condições normais

```bash
k6 run tests/load-test.js
```

### 💪 Stress Test
**Objetivo**: Teste além da capacidade normal
- **VUs**: 100-500 usuários
- **Duração**: 10-60 minutos
- **Uso**: Identificar limites do sistema

```bash
k6 run tests/stress-test.js
```

### ⚡ Spike Test
**Objetivo**: Teste de picos súbitos de tráfego
- **VUs**: Variável (1-1000)
- **Duração**: 5-15 minutos
- **Uso**: Validar comportamento em picos de tráfego

```bash
k6 run tests/spike-test.js
```

## 🌍 Configuração de Ambientes

### Development
```javascript
// environments/development.js
export const config = {
  baseUrl: 'http://localhost:8080',
  timeout: '30s',
  // ...
};
```

### Staging
```javascript
// environments/staging.js
export const config = {
  baseUrl: 'https://staging.e-estoque.com',
  timeout: '10s',
  // ...
};
```

### Production
```javascript
// environments/production.js
export const config = {
  baseUrl: 'https://api.e-estoque.com',
  timeout: '5s',
  // ...
};
```

## 📈 Métricas e Thresholds

### Métricas Principais
- **http_req_duration**: Tempo de resposta das requisições
- **http_req_failed**: Taxa de falha das requisições
- **http_reqs**: Número total de requisições
- **vus**: Usuários virtuais ativos
- **iterations**: Iterações completadas

### Thresholds por Tipo de Teste

| Métrica | Smoke | Load | Stress | Spike |
|---------|-------|------|--------| ------|
| Taxa de Falha | < 1% | < 5% | < 10% | < 15% |
| P95 Response Time | < 2s | < 3s | < 8s | < 10s |
| P99 Response Time | < 5s | < 8s | < 15s | < 20s |

## 🔧 Configurações Avançadas

### Customizar Duração
```bash
k6 run --duration 10m tests/load-test.js
```

### Customizar Usuários Virtuais
```bash
k6 run --vus 50 tests/load-test.js
```

### Múltiplas Saídas
```bash
k6 run --out json=results.json --out csv=results.csv tests/load-test.js
```

### Variáveis de Ambiente
```bash
k6 run --env API_TOKEN=abc123 --env ENVIRONMENT=staging tests/load-test.js
```

## 🤖 Automação e CI/CD

### GitHub Actions
O workflow está configurado em `ci/github-actions.yml` e executa:
- Testes automáticos em PRs
- Testes agendados noturnos
- Geração de relatórios
- Notificações de resultados

### Azure DevOps
O pipeline está configurado em `ci/azure-pipelines.yml` com:
- Execução parametrizada
- Múltiplos ambientes
- Relatórios consolidados
- Integração com Teams/Slack

### Jenkins
O Jenkinsfile está configurado em `ci/Jenkinsfile` oferecendo:
- Pipeline declarativo
- Execução paralela
- Arquivamento de artefatos
- Notificações customizadas

### Execução Local Automatizada

#### PowerShell (Windows)
```powershell
# Execução básica
.\scripts\run-local.ps1 -TestType load

# Execução com relatório
.\scripts\run-local.ps1 -TestType stress -GenerateReport -OpenReport

# Execução customizada
.\scripts\run-local.ps1 -TestType spike -Duration "5m" -VirtualUsers 100 -Environment staging
```

#### Node.js
```bash
# Instalar dependências
npm install

# Executar teste
node scripts/run-tests.js --type=load --env=development
```

## 📊 Relatórios

### Tipos de Relatório
1. **JSON**: Dados brutos para análise programática
2. **CSV**: Dados tabulares para análise em planilhas
3. **HTML**: Relatório visual interativo
4. **Console**: Output em tempo real

### Geração de Relatórios HTML
```bash
# Instalar k6-reporter
npm install -g k6-reporter

# Gerar relatório
k6-reporter results.json --output report.html
```

### Localização dos Relatórios
- **Local**: `./reports/`
- **CI/CD**: Artefatos do pipeline
- **Logs**: `./logs/`

## 🔐 Autenticação

### Configuração de Tokens
```javascript
// No seu teste
import { AuthManager } from '../scripts/auth.js';

const auth = new AuthManager({
  baseUrl: __ENV.BASE_URL,
  username: __ENV.USERNAME,
  password: __ENV.PASSWORD
});

export default function() {
  const token = auth.getToken();
  // Usar token nas requisições
}
```

### Variáveis de Ambiente
```bash
# Definir credenciais
export USERNAME="test@example.com"
export PASSWORD="password123"
export API_TOKEN="bearer_token_here"

# Executar teste
k6 run tests/load-test.js
```

## 🎯 Cenários de Teste

### Cenário de E-commerce
```javascript
import { scenarios } from '../data/scenarios.js';

export let options = {
  scenarios: {
    customer_journey: scenarios.customerJourney,
    admin_operations: scenarios.adminOperations,
    api_integration: scenarios.apiIntegration
  }
};
```

### Cenários Disponíveis
- **Customer Journey**: Navegação típica do cliente
- **Purchase Flow**: Fluxo completo de compra
- **Inventory Management**: Gestão de estoque
- **Sales Reporting**: Consulta de relatórios
- **API Integration**: Integração via API
- **Mobile App Usage**: Uso via aplicativo móvel

## 🛠️ Desenvolvimento de Testes

### Estrutura Básica de um Teste
```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Configurações
export let options = {
  vus: 10,
  duration: '5m',
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.05']
  }
};

// Métricas customizadas
const errorRate = new Rate('errors');

// Setup (executado uma vez)
export function setup() {
  // Preparação inicial
  return { data: 'setup_data' };
}

// Função principal (executada por cada VU)
export default function(data) {
  const response = http.get('https://api.example.com/health');
  
  check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 2s': (r) => r.timings.duration < 2000
  });
  
  errorRate.add(response.status !== 200);
  
  sleep(1);
}

// Teardown (executado uma vez)
export function teardown(data) {
  // Limpeza final
}
```

### Boas Práticas

#### 1. Organização de Código
- Use módulos para reutilização
- Separe configurações por ambiente
- Mantenha dados de teste organizados

#### 2. Métricas e Validações
- Defina thresholds apropriados
- Use checks para validar respostas
- Monitore métricas de negócio

#### 3. Dados de Teste
- Use dados realistas
- Evite dados hardcoded
- Implemente geração dinâmica

#### 4. Performance
- Minimize operações custosas
- Use sleep() adequadamente
- Otimize imports

## 🐛 Troubleshooting

### Problemas Comuns

#### 1. Erro de Conexão
```
ERROR: dial tcp: lookup api.example.com: no such host
```
**Solução**: Verificar URL e conectividade de rede

#### 2. Timeout de Requisição
```
ERROR: request timeout
```
**Solução**: Aumentar timeout ou verificar performance do servidor

#### 3. Falha de Autenticação
```
ERROR: 401 Unauthorized
```
**Solução**: Verificar credenciais e configuração de auth

#### 4. Limite de Rate
```
ERROR: 429 Too Many Requests
```
**Solução**: Implementar rate limiting ou reduzir carga

### Debug e Logs

#### Habilitar Logs Detalhados
```bash
k6 run --verbose tests/load-test.js
```

#### Logs Customizados
```javascript
import { console } from 'k6';

export default function() {
  console.log('Debug info:', response.status);
  console.error('Error occurred:', error.message);
}
```

#### Análise de Performance
```bash
# Executar com profiling
k6 run --summary-trend-stats="avg,min,med,max,p(90),p(95),p(99)" tests/load-test.js
```

## 📚 Recursos Adicionais

### Documentação
- [K6 Official Documentation](https://k6.io/docs/)
- [K6 Examples](https://github.com/grafana/k6/tree/master/examples)
- [Performance Testing Best Practices](https://k6.io/docs/testing-guides/)

### Ferramentas Complementares
- **Grafana**: Visualização de métricas em tempo real
- **InfluxDB**: Armazenamento de métricas históricas
- **Prometheus**: Monitoramento e alertas
- **New Relic**: APM e monitoramento

### Extensões K6
- **k6-reporter**: Geração de relatórios HTML
- **xk6-sql**: Testes de banco de dados
- **xk6-browser**: Testes de browser
- **xk6-kafka**: Testes de Kafka

## 🤝 Contribuição

### Como Contribuir
1. Fork o repositório
2. Crie uma branch para sua feature
3. Implemente os testes
4. Execute os testes localmente
5. Submeta um Pull Request

### Padrões de Código
- Use ESLint para JavaScript
- Siga convenções de nomenclatura
- Documente funções complexas
- Inclua testes para novas features

### Review Process
- Todos os PRs devem passar nos testes
- Code review obrigatório
- Testes de performance devem ser executados
- Documentação deve ser atualizada

## 📞 Suporte

### Contatos
- **Equipe de Performance**: performance@empresa.com
- **DevOps**: devops@empresa.com
- **Slack**: #performance-testing

### Issues e Bugs
- Reporte issues no GitHub
- Inclua logs e configurações
- Descreva passos para reproduzir
- Adicione labels apropriadas

---

## 📝 Changelog

### v1.0.0 (2024-01-15)
- ✅ Configuração inicial do ambiente K6
- ✅ Implementação de testes básicos (smoke, load, stress, spike)
- ✅ Scripts de automação PowerShell e Node.js
- ✅ Pipelines CI/CD (GitHub Actions, Azure DevOps, Jenkins)
- ✅ Configurações de ambiente e dados de teste
- ✅ Métricas customizadas e thresholds
- ✅ Documentação completa

---

**🚀 Happy Testing!** 🎯

> Este ambiente foi configurado para fornecer testes de carga robustos, escaláveis e automatizados. Para dúvidas ou sugestões, consulte a documentação ou entre em contato com a equipe de performance.