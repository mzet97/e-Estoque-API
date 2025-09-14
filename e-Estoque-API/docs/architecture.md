# 🏗️ Guia de Arquitetura - e-Estoque-API

## 📋 Índice

1. [Visão Geral da Arquitetura](#visão-geral-da-arquitetura)
2. [Clean Architecture](#clean-architecture)
3. [Domain-Driven Design (DDD)](#domain-driven-design-ddd)
4. [Command Query Responsibility Segregation (CQRS)](#command-query-responsibility-segregation-cqrs)
5. [Estrutura de Projetos](#estrutura-de-projetos)
6. [Padrões Implementados](#padrões-implementados)
7. [Tecnologias e Frameworks](#tecnologias-e-frameworks)
8. [Fluxo de Dados](#fluxo-de-dados)
9. [Observabilidade](#observabilidade)

## 🎯 Visão Geral da Arquitetura

O e-Estoque-API foi desenvolvido seguindo os princípios da **Clean Architecture**, **Domain-Driven Design (DDD)** e **Command Query Responsibility Segregation (CQRS)**. Esta combinação garante:

- **Separação clara de responsabilidades**
- **Baixo acoplamento entre camadas**
- **Alta testabilidade**
- **Facilidade de manutenção**
- **Escalabilidade horizontal e vertical**

### Diagrama de Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │   Controllers   │  │   Middlewares   │  │   Filters   │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Application Layer                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  Commands   │  │   Queries   │  │     Behaviors       │  │
│  │  Handlers   │  │  Handlers   │  │   (Validation,      │  │
│  │             │  │             │  │   Logging, etc.)    │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Domain Layer                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  Entities   │  │   Events    │  │   Value Objects     │  │
│  │             │  │             │  │                     │  │
│  │ Aggregates  │  │ Repositories│  │    Validations      │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                 Infrastructure Layer                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │ Persistence │  │ Message Bus │  │   External APIs     │  │
│  │   (EF Core) │  │ (RabbitMQ)  │  │                     │  │
│  │             │  │             │  │   Configurations    │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## 🧹 Clean Architecture

### Princípios Fundamentais

1. **Dependency Rule**: Dependências apontam sempre para dentro (das camadas externas para as internas)
2. **Independence**: Cada camada é independente e pode ser testada isoladamente
3. **Testability**: O core business não depende de frameworks externos

### Camadas da Arquitetura

#### 1. **Domain Layer (Core)**
- **Localização**: `e-Estoque-API.Core`
- **Responsabilidades**:
  - Entidades de negócio
  - Regras de domínio
  - Value Objects
  - Domain Events
  - Interfaces de repositórios

#### 2. **Application Layer**
- **Localização**: `e-Estoque-API.Application`
- **Responsabilidades**:
  - Casos de uso (Commands/Queries)
  - Handlers do MediatR
  - DTOs e ViewModels
  - Behaviors (Validação, Logging)
  - Mapeamentos (AutoMapper)

#### 3. **Infrastructure Layer**
- **Localização**: `e-Estoque-API.Infrastructure`
- **Responsabilidades**:
  - Implementação de repositórios
  - Acesso a dados (Entity Framework)
  - Message Bus (RabbitMQ)
  - Configurações externas
  - Integrações com APIs

#### 4. **Presentation Layer**
- **Localização**: `e-Estoque-API.API`
- **Responsabilidades**:
  - Controllers
  - Middlewares
  - Configuração da aplicação
  - Autenticação/Autorização
  - Documentação da API

## 🎯 Domain-Driven Design (DDD)

### Conceitos Implementados

#### **Entities**
```csharp
public abstract class Entity : IEntity
{
    public Guid Id { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime? UpdatedAt { get; private set; }
    public DateTime? DeletedAt { get; private set; }
    public bool IsDeleted { get; private set; }
    
    protected List<IDomainEvent> _events;
    public IEnumerable<IDomainEvent> Events => _events;
}
```

#### **Aggregate Roots**
```csharp
public class AggregateRoot : Entity
{
    // Coordena mudanças em um conjunto de entidades relacionadas
    // Garante consistência transacional
}
```

#### **Domain Events**
- Eventos disparados quando algo importante acontece no domínio
- Permitem comunicação assíncrona entre bounded contexts
- Implementados através do padrão Observer

#### **Value Objects**
- Objetos imutáveis que representam conceitos do domínio
- Não possuem identidade própria
- Comparados por valor, não por referência

### Bounded Contexts Identificados

1. **Product Management**
   - Entities: Product, Category
   - Responsabilidade: Gestão do catálogo de produtos

2. **Inventory Management**
   - Entities: Inventory
   - Responsabilidade: Controle de estoque

3. **Sales Management**
   - Entities: Sale, SaleProduct
   - Responsabilidade: Processamento de vendas

4. **Customer Management**
   - Entities: Customer
   - Responsabilidade: Gestão de clientes

5. **Company Management**
   - Entities: Company
   - Responsabilidade: Multi-tenancy

6. **Tax Management**
   - Entities: Tax
   - Responsabilidade: Cálculo de impostos

## ⚡ Command Query Responsibility Segregation (CQRS)

### Implementação

O CQRS é implementado usando **MediatR** para separar operações de leitura e escrita:

#### **Commands (Escrita)**
```csharp
public class CreateProductCommand : IRequest<Guid>
{
    public string Name { get; set; }
    public string Description { get; set; }
    public decimal Price { get; set; }
    // ... outras propriedades
}
```

#### **Queries (Leitura)**
```csharp
public class GetByIdProductQuery : IRequest<BaseResult<ProductViewModel>>
{
    public Guid Id { get; set; }
}
```

#### **Handlers**
- **Command Handlers**: Processam operações de escrita
- **Query Handlers**: Processam operações de leitura
- Cada handler tem uma única responsabilidade

### Benefícios do CQRS

1. **Separação de Responsabilidades**: Leitura e escrita são otimizadas independentemente
2. **Escalabilidade**: Diferentes estratégias para read/write
3. **Performance**: Queries otimizadas para leitura
4. **Flexibilidade**: Modelos diferentes para leitura e escrita

## 📁 Estrutura de Projetos

```
e-Estoque-API/
├── e-Estoque-API.API/                 # Presentation Layer
│   ├── Controllers/                   # API Controllers
│   ├── Configuration/                 # Configurações da API
│   ├── Extensions/                    # Extension Methods
│   ├── Logging/                       # Configuração de logs
│   └── Program.cs                     # Entry point
│
├── e-Estoque-API.Application/         # Application Layer
│   ├── Auth/                          # Autenticação
│   ├── Categories/                    # Casos de uso - Categorias
│   ├── Companies/                     # Casos de uso - Empresas
│   ├── Customers/                     # Casos de uso - Clientes
│   ├── Inventories/                   # Casos de uso - Estoque
│   ├── Products/                      # Casos de uso - Produtos
│   ├── Sales/                         # Casos de uso - Vendas
│   ├── Taxes/                         # Casos de uso - Impostos
│   ├── Common/                        # Comportamentos comuns
│   ├── Dtos/                          # Data Transfer Objects
│   └── DependencyInjection.cs        # Configuração DI
│
├── e-Estoque-API.Core/                # Domain Layer
│   ├── Entities/                      # Entidades de domínio
│   ├── Events/                        # Domain Events
│   ├── Exceptions/                    # Exceções de domínio
│   ├── Models/                        # Modelos base
│   ├── Repositories/                  # Interfaces de repositório
│   ├── Validations/                   # Validações de domínio
│   └── ValueObjects/                  # Value Objects
│
├── e-Estoque-API.Infrastructure/      # Infrastructure Layer
│   ├── Configuration/                 # Configurações
│   ├── Extensions/                    # Extension Methods
│   ├── MessageBus/                    # RabbitMQ
│   └── Persistence/                   # Entity Framework
│
├── e-Estoque-API.UnitTest/            # Testes Unitários
└── e-Estoque-API.IntegrationTest/     # Testes de Integração
```

## 🔧 Padrões Implementados

### 1. **Repository Pattern**
- Abstração para acesso a dados
- Interfaces no Domain, implementações na Infrastructure
- Facilita testes unitários

### 2. **Unit of Work**
- Coordena transações entre múltiplos repositórios
- Garante consistência de dados

### 3. **Mediator Pattern**
- Implementado via MediatR
- Desacopla Controllers dos Handlers
- Facilita cross-cutting concerns

### 4. **Pipeline Behaviors**
- Validação automática (FluentValidation)
- Logging estruturado
- Tratamento de exceções
- Performance monitoring

### 5. **Domain Events**
- Comunicação assíncrona entre bounded contexts
- Implementação de side effects
- Integração com message bus

## 🛠️ Tecnologias e Frameworks

### **Core Technologies**
- **.NET 8**: Framework principal
- **C# 12**: Linguagem de programação

### **Data Access**
- **Entity Framework Core**: ORM
- **PostgreSQL**: Banco de dados principal
- **Redis**: Cache distribuído

### **Communication**
- **RabbitMQ**: Message broker
- **HTTP/REST**: API communication
- **OData**: Query capabilities

### **Cross-Cutting**
- **MediatR**: Mediator pattern
- **AutoMapper**: Object mapping
- **FluentValidation**: Validation
- **Serilog**: Structured logging

### **Observability**
- **OpenTelemetry**: Distributed tracing
- **Prometheus**: Metrics collection
- **Grafana**: Monitoring dashboards
- **Loki**: Log aggregation

### **Security**
- **JWT**: Authentication
- **ASP.NET Core Identity**: Authorization

### **Testing**
- **xUnit**: Test framework
- **Moq**: Mocking framework
- **FluentAssertions**: Assertion library

## 🔄 Fluxo de Dados

### **Fluxo de Command (Escrita)**

```
1. Controller recebe HTTP Request
2. Controller cria Command
3. MediatR roteia para CommandHandler
4. Pipeline Behaviors executam (Validação, Logging)
5. CommandHandler processa business logic
6. Repository persiste dados
7. Domain Events são disparados
8. Response é retornado
```

### **Fluxo de Query (Leitura)**

```
1. Controller recebe HTTP Request
2. Controller cria Query
3. MediatR roteia para QueryHandler
4. QueryHandler busca dados (com cache se aplicável)
5. AutoMapper converte para ViewModel
6. Response é retornado
```

### **Fluxo de Domain Events**

```
1. Entity dispara Domain Event
2. Event é coletado pelo AggregateRoot
3. UnitOfWork publica events após commit
4. Event Handlers processam side effects
5. Message Bus propaga para outros bounded contexts
```

## 📊 Observabilidade

### **Logging**
- **Structured Logging** com Serilog
- **Correlation IDs** para rastreamento
- **Log Levels** apropriados
- **Sensitive Data** masking

### **Metrics**
- **Application Metrics** (requests, errors, latency)
- **Business Metrics** (sales, inventory levels)
- **Infrastructure Metrics** (CPU, memory, disk)

### **Tracing**
- **Distributed Tracing** com OpenTelemetry
- **Request correlation** across services
- **Performance profiling**

### **Health Checks**
- **Application health** endpoints
- **Database connectivity** checks
- **External dependencies** monitoring

## 🎯 Benefícios da Arquitetura

### **Manutenibilidade**
- Código organizado e bem estruturado
- Separação clara de responsabilidades
- Fácil localização de funcionalidades

### **Testabilidade**
- Baixo acoplamento facilita unit tests
- Mocking de dependências
- Testes isolados por camada

### **Escalabilidade**
- Separação read/write permite otimizações específicas
- Microservices ready
- Horizontal scaling capabilities

### **Flexibilidade**
- Fácil adição de novas funcionalidades
- Mudanças isoladas por bounded context
- Technology stack flexibility

### **Performance**
- Queries otimizadas para leitura
- Caching strategies
- Async/await throughout

---

**Próximos Passos**: Consulte o [Guia do Desenvolvedor](./developer-guide.md) para instruções de configuração e desenvolvimento.