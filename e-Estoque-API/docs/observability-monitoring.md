# 📊 Observabilidade e Monitoramento - e-Estoque-API

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Stack de Observabilidade](#stack-de-observabilidade)
3. [Métricas com Prometheus](#métricas-com-prometheus)
4. [Visualização com Grafana](#visualização-com-grafana)
5. [Logs com Loki](#logs-com-loki)
6. [Tracing com Jaeger](#tracing-com-jaeger)
7. [Armazenamento de Traces com Tempo](#armazenamento-de-traces-com-tempo)
8. [Armazenamento de Métricas com Mimir](#armazenamento-de-métricas-com-mimir)
9. [Configuração e Setup](#configuração-e-setup)
10. [Dashboards Recomendados](#dashboards-recomendados)
11. [Alertas e Notificações](#alertas-e-notificações)
12. [Troubleshooting](#troubleshooting)
13. [Melhores Práticas](#melhores-práticas)
14. [Monitoramento de Performance](#monitoramento-de-performance)
15. [Segurança e Compliance](#segurança-e-compliance)

## 🎯 Visão Geral

O e-Estoque-API implementa uma stack completa de observabilidade baseada nos **três pilares fundamentais**:

### **🔍 Os Três Pilares da Observabilidade**

| Pilar | Ferramenta | Propósito | URL de Acesso |
|-------|------------|-----------|---------------|
| **📊 Métricas** | Prometheus + Mimir | Coleta e armazenamento de métricas | `http://localhost:9090` |
| **📝 Logs** | Loki | Agregação e consulta de logs | Integrado ao Grafana |
| **🔗 Traces** | Jaeger + Tempo | Rastreamento distribuído | `http://localhost:16686` |

### **📈 Visualização e Análise**

| Ferramenta | Função | URL de Acesso |
|------------|--------|---------------|
| **Grafana** | Dashboards e visualização | `http://localhost:3000` |
| **Jaeger UI** | Interface de tracing | `http://localhost:16686` |
| **Prometheus UI** | Interface de métricas | `http://localhost:9090` |

### **🏗️ Arquitetura de Observabilidade**

```mermaid
graph TB
    subgraph "Aplicação"
        API[e-Estoque API]
        API --> |métricas| PROM[Prometheus]
        API --> |logs| LOKI[Loki]
        API --> |traces| JAEGER[Jaeger]
    end
    
    subgraph "Armazenamento"
        PROM --> MIMIR[Mimir]
        JAEGER --> TEMPO[Tempo]
    end
    
    subgraph "Visualização"
        GRAFANA[Grafana]
        GRAFANA --> PROM
        GRAFANA --> LOKI
        GRAFANA --> JAEGER
        GRAFANA --> MIMIR
        GRAFANA --> TEMPO
    end
```

## 🛠️ Stack de Observabilidade

### **📊 Prometheus - Coleta de Métricas**

**Função**: Sistema de monitoramento e alerta com modelo de dados de séries temporais.

**Características**:
- Coleta de métricas via HTTP pull
- Linguagem de consulta PromQL
- Armazenamento local de séries temporais
- Sistema de alertas integrado

**Configuração**:
```yaml
# docker-compose.yml
prometheus:
  image: prom/prometheus:latest
  ports:
    - "9090:9090"
  volumes:
    - ./monitoring/prometheus:/etc/prometheus
    - prometheus_data:/prometheus
  command:
    - '--config.file=/etc/prometheus/prometheus.yml'
    - '--storage.tsdb.path=/prometheus'
    - '--web.console.libraries=/etc/prometheus/console_libraries'
    - '--web.console.templates=/etc/prometheus/consoles'
    - '--storage.tsdb.retention.time=200h'
    - '--web.enable-lifecycle'
```

### **📈 Grafana - Visualização**

**Função**: Plataforma de análise e visualização de dados.

**Características**:
- Dashboards interativos
- Suporte a múltiplas fontes de dados
- Sistema de alertas
- Plugins extensíveis

**Acesso**:
- **URL**: `http://localhost:3000`
- **Usuário**: `admin`
- **Senha**: `admin` (alterar no primeiro acesso)

### **📝 Loki - Agregação de Logs**

**Função**: Sistema de agregação de logs inspirado no Prometheus.

**Características**:
- Indexação eficiente por labels
- Integração nativa com Grafana
- Consultas LogQL
- Armazenamento otimizado

**Configuração**:
```yaml
loki:
  image: grafana/loki:latest
  ports:
    - "3100:3100"
  volumes:
    - ./monitoring/loki:/etc/loki
    - loki_data:/loki
  command: -config.file=/etc/loki/local-config.yaml
```

### **🔗 Jaeger - Tracing Distribuído**

**Função**: Sistema de rastreamento distribuído para monitorar transações.

**Características**:
- Rastreamento de requisições end-to-end
- Análise de latência
- Detecção de gargalos
- Mapa de dependências

**Acesso**:
- **URL**: `http://localhost:16686`
- **Interface**: Jaeger UI

### **⏱️ Tempo - Armazenamento de Traces**

**Função**: Backend de armazenamento para dados de tracing.

**Características**:
- Armazenamento escalável de traces
- Compatível com Jaeger
- Otimizado para consultas
- Retenção configurável

### **🗄️ Mimir - Armazenamento de Métricas**

**Função**: Armazenamento de longo prazo para métricas do Prometheus.

**Características**:
- Armazenamento distribuído
- Alta disponibilidade
- Escalabilidade horizontal
- Compatibilidade com Prometheus

## 📊 Métricas com Prometheus

### **🎯 Métricas da Aplicação**

#### **Métricas HTTP**
```promql
# Taxa de requisições por segundo
rate(http_requests_total[5m])

# Latência média das requisições
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))

# Taxa de erro (status 4xx e 5xx)
rate(http_requests_total{status=~"4..|5.."}[5m])
```

#### **Métricas de Negócio**
```promql
# Vendas por minuto
rate(sales_total[1m]) * 60

# Produtos em estoque baixo
sum(inventory_low_stock_products)

# Usuários ativos
sum(active_users_total)
```

#### **Métricas de Sistema**
```promql
# Uso de CPU
rate(process_cpu_seconds_total[5m]) * 100

# Uso de memória
process_resident_memory_bytes / 1024 / 1024

# Conexões de banco de dados
sum(database_connections_active)
```

### **📈 Configuração de Métricas Customizadas**

```csharp
// Program.cs - Configuração de métricas
using Prometheus;

// Contadores
public static readonly Counter RequestsTotal = Metrics
    .CreateCounter("http_requests_total", "Total HTTP requests", "method", "endpoint", "status");

// Histogramas
public static readonly Histogram RequestDuration = Metrics
    .CreateHistogram("http_request_duration_seconds", "HTTP request duration");

// Gauges
public static readonly Gauge ActiveConnections = Metrics
    .CreateGauge("database_connections_active", "Active database connections");

// Middleware de métricas
app.UseMetricServer(); // Expõe métricas em /metrics
app.UseHttpMetrics(); // Coleta métricas HTTP automaticamente
```

### **⚙️ Configuração do Prometheus**

```yaml
# monitoring/prometheus/prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093

scrape_configs:
  - job_name: 'e-estoque-api'
    static_configs:
      - targets: ['e-estoque-api-1:5000', 'e-estoque-api-2:5000', 'e-estoque-api-3:5000']
    metrics_path: '/metrics'
    scrape_interval: 10s

  - job_name: 'postgres'
    static_configs:
      - targets: ['postgres:5432']
    
  - job_name: 'rabbitmq'
    static_configs:
      - targets: ['rabbitmq:15692']

  - job_name: 'nginx'
    static_configs:
      - targets: ['nginx:9113']
```

## 📊 Visualização com Grafana

### **🎨 Dashboards Principais**

#### **1. Dashboard de Aplicação**

**Painéis Incluídos**:
- Taxa de requisições (RPS)
- Latência (P50, P95, P99)
- Taxa de erro
- Throughput por endpoint
- Status de saúde dos serviços

```json
{
  "dashboard": {
    "title": "e-Estoque API - Overview",
    "panels": [
      {
        "title": "Request Rate",
        "type": "stat",
        "targets": [
          {
            "expr": "sum(rate(http_requests_total[5m]))",
            "legendFormat": "RPS"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.50, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "P50"
          },
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "P95"
          }
        ]
      }
    ]
  }
}
```

#### **2. Dashboard de Infraestrutura**

**Painéis Incluídos**:
- CPU e Memória
- Disco e Rede
- Conexões de banco
- Status dos containers

#### **3. Dashboard de Negócio**

**Painéis Incluídos**:
- Vendas em tempo real
- Produtos mais vendidos
- Estoque crítico
- Usuários ativos

### **📱 Configuração de Data Sources**

```yaml
# grafana/provisioning/datasources/datasources.yml
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
    
  - name: Loki
    type: loki
    access: proxy
    url: http://loki:3100
    
  - name: Jaeger
    type: jaeger
    access: proxy
    url: http://jaeger:16686
    
  - name: Tempo
    type: tempo
    access: proxy
    url: http://tempo:3200
```

## 📝 Logs com Loki

### **🔧 Configuração de Logging**

```csharp
// Program.cs - Configuração de logs
using Serilog;
using Serilog.Sinks.Grafana.Loki;

Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .MinimumLevel.Override("Microsoft", LogEventLevel.Warning)
    .Enrich.FromLogContext()
    .Enrich.WithProperty("Application", "e-Estoque-API")
    .Enrich.WithProperty("Environment", Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT"))
    .WriteTo.Console()
    .WriteTo.GrafanaLoki("http://loki:3100", new[] 
    {
        new LokiLabel { Key = "app", Value = "e-estoque-api" },
        new LokiLabel { Key = "env", Value = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "development" }
    })
    .CreateLogger();

builder.Host.UseSerilog();
```

### **🔍 Consultas LogQL**

```logql
# Logs de erro da aplicação
{app="e-estoque-api"} |= "ERROR"

# Logs de uma requisição específica
{app="e-estoque-api"} | json | RequestId="abc-123"

# Taxa de logs de erro por minuto
sum(rate({app="e-estoque-api"} |= "ERROR" [1m]))

# Logs de login com falha
{app="e-estoque-api"} |= "login" |= "failed"

# Top 10 endpoints com mais logs
topk(10, sum by (endpoint) (rate({app="e-estoque-api"} | json [5m])))
```

### **📊 Structured Logging**

```csharp
// Exemplo de log estruturado
public class ProductController : ControllerBase
{
    private readonly ILogger<ProductController> _logger;

    public async Task<IActionResult> CreateProduct([FromBody] CreateProductCommand command)
    {
        using var activity = Activity.StartActivity("CreateProduct");
        
        _logger.LogInformation("Creating product {ProductName} for company {CompanyId}", 
            command.Name, command.CompanyId);
        
        try
        {
            var result = await _mediator.Send(command);
            
            _logger.LogInformation("Product {ProductId} created successfully", result.Id);
            
            return CreatedAtAction(nameof(GetProduct), new { id = result.Id }, result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to create product {ProductName}", command.Name);
            throw;
        }
    }
}
```

## 🔗 Tracing com Jaeger

### **⚙️ Configuração de Tracing**

```csharp
// Program.cs - Configuração de tracing
using OpenTelemetry;
using OpenTelemetry.Trace;
using OpenTelemetry.Resources;

builder.Services.AddOpenTelemetry()
    .WithTracing(tracerProviderBuilder =>
    {
        tracerProviderBuilder
            .SetResourceBuilder(ResourceBuilder.CreateDefault()
                .AddService("e-estoque-api")
                .AddAttributes(new Dictionary<string, object>
                {
                    ["service.version"] = "1.0.0",
                    ["service.environment"] = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "development"
                }))
            .AddAspNetCoreInstrumentation(options =>
            {
                options.RecordException = true;
                options.Filter = (httpContext) => !httpContext.Request.Path.StartsWithSegments("/health");
            })
            .AddHttpClientInstrumentation()
            .AddEntityFrameworkCoreInstrumentation()
            .AddSqlClientInstrumentation()
            .AddJaegerExporter(options =>
            {
                options.AgentHost = "jaeger";
                options.AgentPort = 6831;
            });
    });
```

### **🎯 Instrumentação Customizada**

```csharp
// Exemplo de instrumentação manual
public class ProductService
{
    private static readonly ActivitySource ActivitySource = new("e-Estoque.ProductService");
    
    public async Task<Product> GetProductAsync(Guid id)
    {
        using var activity = ActivitySource.StartActivity("GetProduct");
        activity?.SetTag("product.id", id.ToString());
        
        try
        {
            var product = await _repository.GetByIdAsync(id);
            
            activity?.SetTag("product.found", product != null);
            activity?.SetTag("product.name", product?.Name);
            
            return product;
        }
        catch (Exception ex)
        {
            activity?.SetStatus(ActivityStatusCode.Error, ex.Message);
            activity?.RecordException(ex);
            throw;
        }
    }
}
```

### **📊 Análise de Traces**

**Métricas Importantes**:
- **Latência**: Tempo total da requisição
- **Spans**: Operações individuais
- **Erros**: Traces com falhas
- **Dependências**: Mapa de serviços

**Consultas Úteis**:
```
# Traces com erro
service:e-estoque-api AND error:true

# Traces lentos (> 1s)
service:e-estoque-api AND duration:>1s

# Traces de um endpoint específico
service:e-estoque-api AND operation:"POST /api/products"
```

## ⚠️ Alertas e Notificações

### **🚨 Regras de Alerta**

```yaml
# monitoring/prometheus/alert_rules.yml
groups:
  - name: e-estoque-api
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate detected"
          description: "Error rate is {{ $value }} errors per second"
          
      - alert: HighLatency
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 1
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "High latency detected"
          description: "95th percentile latency is {{ $value }}s"
          
      - alert: DatabaseConnectionsHigh
        expr: database_connections_active > 80
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High database connections"
          description: "Active connections: {{ $value }}"
          
      - alert: LowStock
        expr: sum(inventory_low_stock_products) > 10
        for: 1m
        labels:
          severity: info
        annotations:
          summary: "Multiple products with low stock"
          description: "{{ $value }} products have low stock"
```

### **📧 Configuração de Notificações**

```yaml
# alertmanager/alertmanager.yml
global:
  smtp_smarthost: 'smtp.gmail.com:587'
  smtp_from: 'alerts@eestoque.com'

route:
  group_by: ['alertname']
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 1h
  receiver: 'web.hook'
  routes:
    - match:
        severity: critical
      receiver: 'critical-alerts'
    - match:
        severity: warning
      receiver: 'warning-alerts'

receivers:
  - name: 'web.hook'
    webhook_configs:
      - url: 'http://webhook:5000/alerts'
        
  - name: 'critical-alerts'
    email_configs:
      - to: 'admin@eestoque.com'
        subject: '[CRITICAL] {{ .GroupLabels.alertname }}'
        body: |
          {{ range .Alerts }}
          Alert: {{ .Annotations.summary }}
          Description: {{ .Annotations.description }}
          {{ end }}
    slack_configs:
      - api_url: 'https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK'
        channel: '#alerts'
        title: 'Critical Alert'
        text: '{{ range .Alerts }}{{ .Annotations.summary }}{{ end }}'
        
  - name: 'warning-alerts'
    email_configs:
      - to: 'team@eestoque.com'
        subject: '[WARNING] {{ .GroupLabels.alertname }}'
```

## 🔧 Configuração e Setup

### **🚀 Inicialização Rápida**

```bash
# 1. Subir toda a stack de observabilidade
docker-compose up -d prometheus grafana loki jaeger tempo mimir

# 2. Verificar status dos serviços
docker-compose ps

# 3. Acessar interfaces
# Grafana: http://localhost:3000 (admin/admin)
# Prometheus: http://localhost:9090
# Jaeger: http://localhost:16686
```

### **📁 Estrutura de Arquivos**

```
monitoring/
├── prometheus/
│   ├── prometheus.yml
│   ├── alert_rules.yml
│   └── targets/
├── grafana/
│   ├── provisioning/
│   │   ├── datasources/
│   │   └── dashboards/
│   └── dashboards/
│       ├── api-overview.json
│       ├── infrastructure.json
│       └── business-metrics.json
├── loki/
│   └── local-config.yaml
├── jaeger/
│   └── jaeger-config.yml
└── alertmanager/
    └── alertmanager.yml
```

### **🔐 Configuração de Segurança**

```yaml
# grafana/grafana.ini
[security]
admin_user = admin
admin_password = $__env{GF_SECURITY_ADMIN_PASSWORD}
secret_key = $__env{GF_SECURITY_SECRET_KEY}

[auth]
disable_login_form = false
disable_signout_menu = false

[auth.basic]
enabled = true

[users]
allow_sign_up = false
allow_org_create = false
```

## 📊 Dashboards Recomendados

### **1. API Performance Dashboard**

**Métricas Principais**:
- Request Rate (RPS)
- Response Time (P50, P95, P99)
- Error Rate (%)
- Throughput por endpoint
- Status codes distribution

### **2. Infrastructure Dashboard**

**Métricas Principais**:
- CPU Usage (%)
- Memory Usage (MB)
- Disk I/O
- Network Traffic
- Container Health

### **3. Business Metrics Dashboard**

**Métricas Principais**:
- Sales per minute
- Active users
- Product views
- Inventory levels
- Revenue tracking

### **4. Database Dashboard**

**Métricas Principais**:
- Connection pool usage
- Query performance
- Lock waits
- Transaction rate
- Database size

### **📥 Importação de Dashboards**

```bash
# Importar dashboards via API
curl -X POST \
  http://admin:admin@localhost:3000/api/dashboards/db \
  -H 'Content-Type: application/json' \
  -d @dashboards/api-overview.json
```

## 🚨 Troubleshooting

### **❌ Problemas Comuns**

#### **1. Prometheus não coleta métricas**

```bash
# Verificar targets
curl http://localhost:9090/api/v1/targets

# Verificar configuração
docker-compose exec prometheus promtool check config /etc/prometheus/prometheus.yml

# Logs do Prometheus
docker-compose logs prometheus
```

#### **2. Grafana não conecta ao Prometheus**

```bash
# Testar conectividade
docker-compose exec grafana curl http://prometheus:9090/api/v1/query?query=up

# Verificar data sources
curl -u admin:admin http://localhost:3000/api/datasources
```

#### **3. Jaeger não recebe traces**

```bash
# Verificar configuração do agente
docker-compose logs jaeger

# Testar envio de trace
curl -X POST http://localhost:14268/api/traces \
  -H 'Content-Type: application/json' \
  -d '{"data": [{"traceID": "test"}]}'
```

#### **4. Loki não recebe logs**

```bash
# Verificar configuração
docker-compose exec loki cat /etc/loki/local-config.yaml

# Testar envio de log
curl -X POST http://localhost:3100/loki/api/v1/push \
  -H 'Content-Type: application/json' \
  -d '{"streams": [{"stream": {"job": "test"}, "values": [["$(date +%s)000000000", "test log"]]}]}'
```

### **🔧 Comandos de Diagnóstico**

```bash
# Status geral dos serviços
docker-compose ps

# Logs de todos os serviços de monitoramento
docker-compose logs prometheus grafana loki jaeger

# Verificar uso de recursos
docker stats

# Verificar conectividade entre serviços
docker-compose exec grafana ping prometheus
docker-compose exec prometheus ping loki
```

## 🎯 Melhores Práticas

### **📊 Métricas**

1. **Use labels com moderação**: Evite alta cardinalidade
2. **Nomeação consistente**: Siga convenções (ex: `http_requests_total`)
3. **Métricas de negócio**: Inclua métricas relevantes ao domínio
4. **Retenção adequada**: Configure retenção baseada na necessidade

### **📝 Logs**

1. **Structured logging**: Use JSON para facilitar consultas
2. **Níveis apropriados**: INFO para eventos importantes, DEBUG para desenvolvimento
3. **Contexto suficiente**: Inclua IDs de correlação
4. **Evite logs sensíveis**: Não registre senhas ou dados pessoais

### **🔗 Traces**

1. **Sampling inteligente**: Use sampling para reduzir overhead
2. **Spans significativos**: Trace operações importantes
3. **Tags úteis**: Adicione contexto relevante
4. **Propagação de contexto**: Mantenha trace context entre serviços

### **🚨 Alertas**

1. **Alertas acionáveis**: Só alerte sobre problemas que requerem ação
2. **Evite fadiga**: Configure thresholds apropriados
3. **Escalação**: Implemente níveis de severidade
4. **Documentação**: Inclua runbooks nos alertas

## 📈 Monitoramento de Performance

### **🎯 SLIs (Service Level Indicators)**

```promql
# Availability (Disponibilidade)
(sum(rate(http_requests_total{status!~"5.."}[5m])) / sum(rate(http_requests_total[5m]))) * 100

# Latency (Latência)
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))

# Throughput (Taxa de transferência)
sum(rate(http_requests_total[5m]))

# Error Rate (Taxa de erro)
(sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))) * 100
```

### **📊 SLOs (Service Level Objectives)**

| Métrica | SLO | Período |
|---------|-----|----------|
| **Disponibilidade** | 99.9% | 30 dias |
| **Latência P95** | < 500ms | 7 dias |
| **Taxa de Erro** | < 0.1% | 24 horas |
| **Throughput** | > 100 RPS | Pico |

### **🔍 Error Budget**

```promql
# Error budget restante (30 dias)
(
  1 - (
    sum(rate(http_requests_total{status=~"5.."}[30d])) / 
    sum(rate(http_requests_total[30d]))
  )
) / 0.001 * 100
```

## 🔒 Segurança e Compliance

### **🛡️ Configurações de Segurança**

```yaml
# Grafana - Configuração de segurança
[security]
cookie_secure = true
cookie_samesite = strict
strict_transport_security = true
strict_transport_security_max_age_seconds = 86400

[auth]
oauth_auto_login = false
signout_redirect_url = /login

[snapshots]
external_enabled = false
```

### **📋 Compliance e Auditoria**

1. **Logs de auditoria**: Registre todas as ações administrativas
2. **Retenção de dados**: Configure políticas de retenção
3. **Acesso controlado**: Implemente RBAC
4. **Backup regular**: Faça backup das configurações

### **🔐 Autenticação e Autorização**

```yaml
# Grafana LDAP/OAuth
[auth.ldap]
enabled = true
config_file = /etc/grafana/ldap.toml

[auth.oauth]
name = OAuth
enabled = true
allow_sign_up = true
client_id = your_client_id
client_secret = your_client_secret
scopes = openid profile email
auth_url = https://your-oauth-provider/auth
token_url = https://your-oauth-provider/token
```

---

## 📞 Recursos Adicionais

### **📚 Documentação Relacionada**

- [Guia de Arquitetura](./architecture.md)
- [Guia do Desenvolvedor](./developer-guide.md)
- [Guia de Implantação](./deployment.md)
- [Documentação da API](./api-documentation.md)

### **🔗 Links Úteis**

- [Prometheus Documentation](https://prometheus.io/docs/)
- [Grafana Documentation](https://grafana.com/docs/)
- [Jaeger Documentation](https://www.jaegertracing.io/docs/)
- [Loki Documentation](https://grafana.com/docs/loki/)
- [OpenTelemetry .NET](https://opentelemetry.io/docs/instrumentation/net/)

### **🛠️ Ferramentas de Desenvolvimento**

- **Prometheus Query Browser**: `http://localhost:9090/graph`
- **Grafana Explore**: `http://localhost:3000/explore`
- **Jaeger Search**: `http://localhost:16686/search`

**Última atualização**: Janeiro 2024
**Versão**: 1.0.0