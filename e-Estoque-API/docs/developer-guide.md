# 👨‍💻 Guia do Desenvolvedor - e-Estoque-API

## 📋 Índice

1. [Requisitos do Sistema](#requisitos-do-sistema)
2. [Configuração do Ambiente](#configuração-do-ambiente)
3. [Instalação e Setup](#instalação-e-setup)
4. [Estrutura do Projeto](#estrutura-do-projeto)
5. [Fluxo de Trabalho](#fluxo-de-trabalho)
6. [Padrões de Desenvolvimento](#padrões-de-desenvolvimento)
7. [Testes](#testes)
8. [Debugging e Troubleshooting](#debugging-e-troubleshooting)
9. [Contribuindo](#contribuindo)

## 🖥️ Requisitos do Sistema

### **Requisitos Mínimos**

#### **Software Obrigatório**
- **.NET 8 SDK** (versão 8.0 ou superior)
- **Docker Desktop** (versão 4.0 ou superior)
- **Git** (versão 2.30 ou superior)
- **IDE/Editor**:
  - Visual Studio 2022 (17.8 ou superior) **[Recomendado]**
  - Visual Studio Code com extensões C#
  - JetBrains Rider

#### **Ferramentas de Desenvolvimento**
- **PostgreSQL Client** (pgAdmin, DBeaver, ou similar)
- **API Testing Tool** (Postman, Insomnia, ou similar)
- **Docker Compose** (incluído no Docker Desktop)

#### **Hardware Mínimo**
- **RAM**: 8GB (16GB recomendado)
- **CPU**: 4 cores (8 cores recomendado)
- **Armazenamento**: 10GB livres
- **Sistema Operacional**: Windows 10/11, macOS 10.15+, ou Linux Ubuntu 20.04+

### **Dependências Externas**

O projeto utiliza as seguintes tecnologias que serão executadas via Docker:

- **PostgreSQL 17**: Banco de dados principal
- **Redis 7.2**: Cache distribuído
- **RabbitMQ**: Message broker
- **Keycloak**: Servidor de autenticação
- **Grafana**: Dashboards de monitoramento
- **Prometheus**: Coleta de métricas
- **Loki**: Agregação de logs
- **Tempo**: Distributed tracing
- **Jaeger**: Tracing UI
- **Nginx**: Load balancer e proxy reverso

## ⚙️ Configuração do Ambiente

### **1. Instalação do .NET 8 SDK**

#### Windows
```powershell
# Via winget
winget install Microsoft.DotNet.SDK.8

# Ou baixe diretamente de:
# https://dotnet.microsoft.com/download/dotnet/8.0
```

#### macOS
```bash
# Via Homebrew
brew install dotnet

# Ou baixe diretamente de:
# https://dotnet.microsoft.com/download/dotnet/8.0
```

#### Linux (Ubuntu/Debian)
```bash
# Adicionar repositório Microsoft
wget https://packages.microsoft.com/config/ubuntu/22.04/packages-microsoft-prod.deb -O packages-microsoft-prod.deb
sudo dpkg -i packages-microsoft-prod.deb
rm packages-microsoft-prod.deb

# Instalar .NET SDK
sudo apt-get update
sudo apt-get install -y dotnet-sdk-8.0
```

### **2. Verificação da Instalação**

```bash
# Verificar versão do .NET
dotnet --version
# Deve retornar: 8.0.x

# Verificar SDKs instalados
dotnet --list-sdks

# Verificar runtimes instalados
dotnet --list-runtimes
```

### **3. Configuração do Docker**

#### Windows
1. Baixe e instale o [Docker Desktop](https://www.docker.com/products/docker-desktop)
2. Habilite WSL 2 se solicitado
3. Configure recursos mínimos:
   - **Memory**: 4GB
   - **CPUs**: 2
   - **Disk**: 20GB

#### macOS/Linux
```bash
# Verificar instalação do Docker
docker --version
docker-compose --version

# Testar funcionamento
docker run hello-world
```

### **4. Configuração do IDE**

#### Visual Studio 2022
**Workloads necessários:**
- ASP.NET and web development
- .NET desktop development
- Data storage and processing

**Extensões recomendadas:**
- Docker Tools
- Entity Framework Core Power Tools
- SonarLint
- GitLens

#### Visual Studio Code
**Extensões obrigatórias:**
```bash
# Instalar extensões via CLI
code --install-extension ms-dotnettools.csharp
code --install-extension ms-dotnettools.vscode-dotnet-runtime
code --install-extension ms-vscode.vscode-json
code --install-extension ms-azuretools.vscode-docker
code --install-extension humao.rest-client
```

## 🚀 Instalação e Setup

### **1. Clone do Repositório**

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/e-Estoque-API.git
cd e-Estoque-API

# Verificar estrutura
ls -la
```

### **2. Configuração de Variáveis de Ambiente**

```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar variáveis (use seu editor preferido)
nano .env  # ou code .env
```

**Configuração mínima do `.env`:**
```env
# Redis
REDIS_PASSWORD=dsv@123

# Postgres
POSTGRES_USER=postgres
POSTGRES_PASSWORD=dsv@123
POSTGRES_DB=e-estoque

# PgAdmin
PGADMIN_DEFAULT_EMAIL=admin@admin.com
PGADMIN_DEFAULT_PASSWORD=admin

# RabbitMQ
RABBITMQ_DEFAULT_USER=dsv
RABBITMQ_DEFAULT_PASS=dsv@123

# Keycloak
KC_DB=postgres
KC_DB_URL_HOST=postgres
KC_DB_URL_DATABASE=keycloak
KC_DB_PASSWORD=dsv@123
KC_DB_USERNAME=postgres
KC_DB_SCHEMA=public
KEYCLOAK_ADMIN=admin
KEYCLOAK_ADMIN_PASSWORD=admin

# Grafana
GF_SECURITY_ADMIN_USER=admin
GF_SECURITY_ADMIN_PASSWORD=admin

# Jaeger
LOG_LEVEL=info
```

### **3. Inicialização da Infraestrutura**

```bash
# Subir todos os serviços de infraestrutura
docker-compose up -d

# Verificar status dos containers
docker-compose ps

# Verificar logs (se necessário)
docker-compose logs -f [nome-do-serviço]
```

**Aguarde todos os serviços ficarem "healthy" antes de prosseguir.**

### **4. Configuração do Banco de Dados**

```bash
# Navegar para o projeto da API
cd e-Estoque-API

# Restaurar dependências
dotnet restore

# Aplicar migrations (se existirem)
dotnet ef database update --project e-Estoque-API.Infrastructure --startup-project e-Estoque-API.API

# Ou criar migration inicial (se necessário)
dotnet ef migrations add InitialCreate --project e-Estoque-API.Infrastructure --startup-project e-Estoque-API.API
```

### **5. Executar a Aplicação**

```bash
# Executar em modo desenvolvimento
dotnet run --project e-Estoque-API.API

# Ou com hot reload
dotnet watch run --project e-Estoque-API.API
```

### **6. Verificação da Instalação**

**URLs de Acesso:**
- **API**: http://localhost:5000
- **API (HTTPS)**: https://localhost:5001
- **Swagger**: http://localhost:5000/swagger
- **Health Check**: http://localhost:5000/health
- **Metrics**: http://localhost:5000/metrics

**Serviços de Infraestrutura:**
- **Grafana**: http://localhost:3000 (admin/admin)
- **Prometheus**: http://localhost:9090
- **RabbitMQ**: http://localhost:15672 (dsv/dsv@123)
- **Keycloak**: http://localhost:8080 (admin/admin)
- **pgAdmin**: http://localhost:5050 (admin@admin.com/admin)

## 📁 Estrutura do Projeto

### **Organização de Pastas**

```
e-Estoque-API/
├── 📁 e-Estoque-API.API/           # Camada de Apresentação
│   ├── 📁 Controllers/             # Controllers da API
│   ├── 📁 Configuration/           # Configurações
│   ├── 📁 Extensions/              # Extension Methods
│   ├── 📁 Logging/                 # Configuração de logs
│   ├── 📄 Program.cs               # Entry point
│   └── 📄 appsettings.json         # Configurações
│
├── 📁 e-Estoque-API.Application/   # Camada de Aplicação
│   ├── 📁 [Feature]/               # Organizados por feature
│   │   ├── 📁 Commands/            # Commands (Write)
│   │   ├── 📁 Queries/             # Queries (Read)
│   │   ├── 📁 Handlers/            # Command/Query Handlers
│   │   └── 📁 ViewModels/          # DTOs de resposta
│   ├── 📁 Common/                  # Comportamentos comuns
│   └── 📄 DependencyInjection.cs  # Configuração DI
│
├── 📁 e-Estoque-API.Core/          # Camada de Domínio
│   ├── 📁 Entities/                # Entidades de negócio
│   ├── 📁 Events/                  # Domain Events
│   ├── 📁 Repositories/            # Interfaces
│   ├── 📁 ValueObjects/            # Value Objects
│   └── 📁 Validations/             # Validações de domínio
│
├── 📁 e-Estoque-API.Infrastructure/ # Camada de Infraestrutura
│   ├── 📁 Persistence/             # Entity Framework
│   ├── 📁 MessageBus/              # RabbitMQ
│   └── 📁 Configuration/           # Configurações
│
├── 📁 e-Estoque-API.UnitTest/      # Testes Unitários
└── 📁 e-Estoque-API.IntegrationTest/ # Testes de Integração
```

### **Convenções de Nomenclatura**

#### **Arquivos e Pastas**
- **PascalCase** para nomes de arquivos e pastas
- **Sufixos específicos**: `Command`, `Query`, `Handler`, `ViewModel`
- **Organização por feature** na camada Application

#### **Classes e Interfaces**
```csharp
// Commands
public class CreateProductCommand : IRequest<Guid>

// Queries
public class GetProductByIdQuery : IRequest<ProductViewModel>

// Handlers
public class CreateProductCommandHandler : IRequestHandler<CreateProductCommand, Guid>

// ViewModels
public class ProductViewModel

// Entities
public class Product : AggregateRoot

// Repositories
public interface IProductRepository : IRepository<Product>
```

## 🔄 Fluxo de Trabalho

### **1. Desenvolvimento de Nova Feature**

#### **Passo 1: Análise e Design**
```bash
# Criar branch para a feature
git checkout -b feature/nova-funcionalidade

# Documentar requisitos (se necessário)
# Criar/atualizar diagramas de domínio
```

#### **Passo 2: Implementação do Domínio**
```csharp
// 1. Criar/atualizar entidades no Core
public class NovaEntidade : AggregateRoot
{
    // Propriedades e métodos de negócio
}

// 2. Criar Value Objects (se necessário)
public class NovoValueObject : ValueObject
{
    // Implementação
}

// 3. Criar Domain Events (se necessário)
public class NovoEventoDominio : IDomainEvent
{
    // Propriedades do evento
}
```

#### **Passo 3: Implementação da Aplicação**
```csharp
// 1. Criar Commands
public class NovoCommand : IRequest<ResultType>

// 2. Criar Queries
public class NovaQuery : IRequest<ViewModel>

// 3. Criar Handlers
public class NovoCommandHandler : IRequestHandler<NovoCommand, ResultType>

// 4. Criar ViewModels
public class NovoViewModel
```

#### **Passo 4: Implementação da Infraestrutura**
```csharp
// 1. Configurar Entity Framework
public class NovaEntidadeConfiguration : IEntityTypeConfiguration<NovaEntidade>

// 2. Atualizar DbContext
public DbSet<NovaEntidade> NovasEntidades { get; set; }

// 3. Criar Migration
dotnet ef migrations add AdicionarNovaEntidade
```

#### **Passo 5: Implementação da API**
```csharp
// 1. Criar Controller
[ApiController]
[Route("api/[controller]")]
public class NovaController : ControllerBase
{
    // Endpoints
}
```

#### **Passo 6: Testes**
```csharp
// 1. Testes Unitários
public class NovoCommandHandlerTests
{
    // Testes do handler
}

// 2. Testes de Integração
public class NovaControllerIntegrationTests
{
    // Testes end-to-end
}
```

### **2. Processo de Code Review**

#### **Antes de Criar PR**
```bash
# Executar testes
dotnet test

# Verificar build
dotnet build

# Verificar formatação
dotnet format

# Atualizar documentação (se necessário)
```

#### **Checklist de Code Review**
- [ ] Segue padrões de arquitetura (Clean Architecture, DDD, CQRS)
- [ ] Testes unitários implementados
- [ ] Testes de integração implementados (se aplicável)
- [ ] Documentação atualizada
- [ ] Logs apropriados implementados
- [ ] Tratamento de erros adequado
- [ ] Performance considerada
- [ ] Segurança verificada

### **3. Debugging e Desenvolvimento**

#### **Configuração de Debug no Visual Studio**
```json
// launchSettings.json
{
  "profiles": {
    "e-Estoque-API.API": {
      "commandName": "Project",
      "dotnetRunMessages": true,
      "launchBrowser": true,
      "launchUrl": "swagger",
      "applicationUrl": "https://localhost:5001;http://localhost:5000",
      "environmentVariables": {
        "ASPNETCORE_ENVIRONMENT": "Development"
      }
    }
  }
}
```

#### **Configuração de Debug no VS Code**
```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": ".NET Core Launch (web)",
      "type": "coreclr",
      "request": "launch",
      "preLaunchTask": "build",
      "program": "${workspaceFolder}/e-Estoque-API.API/bin/Debug/net8.0/e-Estoque-API.API.dll",
      "args": [],
      "cwd": "${workspaceFolder}/e-Estoque-API.API",
      "stopAtEntry": false,
      "serverReadyAction": {
        "action": "openExternally",
        "pattern": "\\bNow listening on:\\s+(https?://\\S+)"
      },
      "env": {
        "ASPNETCORE_ENVIRONMENT": "Development"
      }
    }
  ]
}
```

## 🧪 Testes

### **Estrutura de Testes**

#### **Testes Unitários**
```csharp
// Exemplo de teste de Command Handler
[Fact]
public async Task Handle_ValidCommand_ShouldCreateProduct()
{
    // Arrange
    var command = new CreateProductCommand
    {
        Name = "Produto Teste",
        Price = 100.00m
    };
    
    var mockRepository = new Mock<IProductRepository>();
    var handler = new CreateProductCommandHandler(mockRepository.Object);
    
    // Act
    var result = await handler.Handle(command, CancellationToken.None);
    
    // Assert
    result.Should().NotBeEmpty();
    mockRepository.Verify(x => x.AddAsync(It.IsAny<Product>()), Times.Once);
}
```

#### **Testes de Integração**
```csharp
// Exemplo de teste de integração
public class ProductsControllerIntegrationTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;
    
    public ProductsControllerIntegrationTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
        _client = _factory.CreateClient();
    }
    
    [Fact]
    public async Task GetProducts_ShouldReturnOkResult()
    {
        // Act
        var response = await _client.GetAsync("/api/products");
        
        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
```

### **Executando Testes**

```bash
# Executar todos os testes
dotnet test

# Executar testes com coverage
dotnet test --collect:"XPlat Code Coverage"

# Executar testes específicos
dotnet test --filter "Category=Unit"
dotnet test --filter "Category=Integration"

# Executar testes em modo watch
dotnet watch test
```

## 🐛 Debugging e Troubleshooting

### **Problemas Comuns**

#### **1. Erro de Conexão com Banco**
```bash
# Verificar se PostgreSQL está rodando
docker-compose ps postgres

# Verificar logs do PostgreSQL
docker-compose logs postgres

# Testar conexão
dotnet ef database update --project e-Estoque-API.Infrastructure --startup-project e-Estoque-API.API
```

#### **2. Erro de Dependências**
```bash
# Limpar e restaurar dependências
dotnet clean
dotnet restore
dotnet build
```

#### **3. Problemas com Docker**
```bash
# Reiniciar containers
docker-compose down
docker-compose up -d

# Limpar volumes (CUIDADO: apaga dados)
docker-compose down -v
```

### **Logs e Monitoramento**

#### **Visualizar Logs da Aplicação**
- **Console**: Logs aparecem no terminal durante desenvolvimento
- **Grafana Loki**: http://localhost:3000 → Explore → Loki
- **Arquivos**: Configurados no `appsettings.json`

#### **Métricas e Performance**
- **Prometheus**: http://localhost:9090
- **Grafana Dashboards**: http://localhost:3000
- **Application Insights**: Configurado para produção

## 🤝 Contribuindo

### **Padrões de Commit**

Use [Conventional Commits](https://www.conventionalcommits.org/):

```bash
# Exemplos
git commit -m "feat: adicionar endpoint de criação de produto"
git commit -m "fix: corrigir validação de preço negativo"
git commit -m "docs: atualizar documentação da API"
git commit -m "test: adicionar testes para ProductService"
git commit -m "refactor: melhorar performance do query de produtos"
```

### **Processo de Contribuição**

1. **Fork** o repositório
2. **Crie** uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. **Implemente** seguindo os padrões estabelecidos
4. **Adicione** testes adequados
5. **Commit** suas mudanças
6. **Push** para a branch (`git push origin feature/nova-feature`)
7. **Abra** um Pull Request

### **Padrões de Código**

- Siga as convenções do C# e .NET
- Use EditorConfig para formatação
- Implemente testes para novas funcionalidades
- Documente APIs públicas
- Mantenha cobertura de testes acima de 80%

---

**Próximos Passos**: 
- Consulte o [Guia de Uso](./usage-guide.md) para aprender a utilizar a API
- Veja a [Documentação da API](./api-documentation.md) para detalhes dos endpoints
- Confira o [Guia de Implantação](./deployment.md) para deploy em produção