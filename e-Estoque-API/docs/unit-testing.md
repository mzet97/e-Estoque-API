# Documentação dos Testes Unitários - e-Estoque-API.UnitTest

## Visão Geral

O projeto `e-Estoque-API.UnitTest` contém a suíte completa de testes unitários para a API de controle de estoque. Os testes são organizados seguindo a arquitetura Clean Architecture e utilizam as melhores práticas de teste em .NET.

## Estrutura do Projeto

```
e-Estoque-API.UnitTest/
├── Auth/                    # Testes de autenticação
│   └── Commands/
│       └── Handlers/
├── Categories/              # Testes de categorias
│   ├── Commands/
│   │   └── Handlers/
│   └── Queries/
│       └── Handlers/
├── Companies/               # Testes de empresas
│   ├── Commands/
│   │   └── Handlers/
│   └── Queries/
│       └── Handlers/
├── Customers/               # Testes de clientes
│   ├── Commands/
│   │   └── Handlers/
│   └── Queries/
│       └── Handlers/
├── Inventories/             # Testes de inventários
│   └── Commands/
│       └── Handlers/
├── Products/                # Testes de produtos
│   ├── Commands/
│   │   └── Handlers/
│   └── Queries/
│       └── Handlers/
├── Sales/                   # Testes de vendas
│   └── Commands/
│       └── Handlers/
├── Taxes/                   # Testes de impostos
│   └── Commands/
│       └── Handlers/
├── BaseTest.cs              # Classe base para testes
├── GlobalUsings.cs          # Usings globais
└── e-Estoque-API.UnitTest.csproj
```

## Tecnologias e Frameworks

### Principais Dependências

- **xUnit**: Framework de testes principal
- **Moq**: Framework para criação de mocks
- **FluentAssertions**: Biblioteca para assertions mais legíveis
- **Bogus**: Geração de dados fake para testes
- **Microsoft.EntityFrameworkCore.InMemory**: Banco de dados em memória para testes
- **Coverlet**: Ferramenta de cobertura de código
- **ReportGenerator**: Geração de relatórios de cobertura

### Configuração do Projeto

```xml
<PropertyGroup>
  <TargetFramework>net8.0</TargetFramework>
  <RootNamespace>e_Estoque_API.UnitTest</RootNamespace>
  <ImplicitUsings>enable</ImplicitUsings>
  <Nullable>disable</Nullable>
  <IsPackable>false</IsPackable>
  <IsTestProject>true</IsTestProject>
</PropertyGroup>
```

## Arquitetura dos Testes

### Classe BaseTest

A classe `BaseTest` fornece a infraestrutura comum para todos os testes:

```csharp
public class BaseTest : IDisposable
{
    public ServiceProvider ServiceProvider { get; private set; }
    
    // Configuração do banco em memória
    // Injeção de dependências
    // Dados de seed para testes
}
```

**Características:**
- Configuração de banco de dados em memória (Entity Framework InMemory)
- Container de injeção de dependências configurado
- Método `SeedTestData()` para popular dados de teste
- Implementa `IDisposable` para limpeza de recursos

### Padrões de Teste

Todos os testes seguem o padrão **AAA (Arrange, Act, Assert)**:

```csharp
[Fact]
public async Task TestMethodName()
{
    // Arrange - Preparação dos dados e mocks
    var mock = new Mock<IRepository>();
    var handler = new CommandHandler(mock.Object);
    
    // Act - Execução da ação sendo testada
    var result = await handler.Handle(command, CancellationToken.None);
    
    // Assert - Verificação dos resultados
    result.Should().NotBeNull();
    mock.Verify(x => x.Method(), Times.Once);
}
```

## Módulos de Teste

### 1. Auth (Autenticação)

**Handlers Testados:**
- `LoginUserCommandHandler`
- `RegisterUserCommandHandler`
- `SystemLoginCommandHandler`

**Cenários Cobertos:**
- Login com credenciais válidas
- Login com credenciais inválidas
- Registro de novos usuários
- Autenticação do sistema
- Integração com Keycloak

### 2. Categories (Categorias)

**Commands:**
- `CreateCategoryCommandHandler`
- `UpdateCategoryCommandHandler`

**Queries:**
- `GetByIdCategoryQueryHandler`
- `SearchCategoryQueryHandler`

**Cenários Cobertos:**
- Criação de categorias válidas
- Validação de dados obrigatórios
- Busca por ID existente/inexistente
- Pesquisa com filtros
- Atualização de categorias

### 3. Companies (Empresas)

**Commands:**
- `CreateCompanyCommandHandler`
- `UpdateCompanyCommandHandler`
- `DeleteCompanyCommandHandler`

**Queries:**
- `GetByIdCompanyQueryHandler`
- `SearchCompanyQueryHandler`

**Cenários Cobertos:**
- CRUD completo de empresas
- Validação de CNPJ
- Validação de endereços
- Busca com paginação
- Exclusão lógica

### 4. Customers (Clientes)

**Commands:**
- `CreateCustomerCommandHandler`
- `UpdateCustomerCommandHandler`
- `DeleteCustomerCommandHandler`

**Queries:**
- `GetByIdCustomerQueryHandler`
- `SearchCustomerQueryHandler`

**Cenários Cobertos:**
- Criação de clientes com endereços
- Validação de CPF/CNPJ
- Atualização de dados pessoais
- Busca com filtros avançados
- Exclusão de clientes

### 5. Inventories (Inventários)

**Commands:**
- `CreateInventoryCommandHandler`
- `UpdateInventoryCommandHandler`
- `DeleteInventoryCommandHandler`

**Cenários Cobertos:**
- Criação de registros de inventário
- Atualização de quantidades
- Validação de produtos existentes
- Exclusão de inventários

### 6. Products (Produtos)

**Commands:**
- `CreateProductCommandHandler`
- `UpdateProductCommandHandler`

**Queries:**
- `SearchProductQueryHandler`

**Cenários Cobertos:**
- Criação de produtos com categorias
- Validação de preços
- Atualização de informações
- Busca com filtros
- Associação com categorias

### 7. Sales (Vendas)

**Commands:**
- `CreateSaleCommandHandler`

**Cenários Cobertos:**
- Criação de vendas completas
- Validação de itens
- Cálculo de totais
- Validação de estoque
- Associação com clientes

### 8. Taxes (Impostos)

**Commands:**
- `CreateTaxCommandHandler`
- `UpdateTaxCommandHandler`

**Cenários Cobertos:**
- Criação de impostos
- Validação de percentuais
- Atualização de alíquotas
- Validação de tipos de imposto

## Estratégias de Mock

### Repositórios

Todos os repositórios são mockados usando Moq:

```csharp
var repositoryMock = new Mock<ICustomerRepository>();
repositoryMock.Setup(x => x.GetByIdAsync(It.IsAny<Guid>()))
              .ReturnsAsync(customer);
```

### Message Bus

O sistema de mensageria é mockado para evitar dependências externas:

```csharp
var messageBusMock = new Mock<IMessageBusClient>();
messageBusMock.Setup(x => x.PublishAsync(It.IsAny<object>(), It.IsAny<string>()))
              .Returns(Task.CompletedTask);
```

### HTTP Client (Auth)

Para testes de autenticação, o HttpClient é mockado:

```csharp
var httpMessageHandlerMock = new Mock<HttpMessageHandler>();
var httpClient = new HttpClient(httpMessageHandlerMock.Object);
```

## Cobertura de Código

### Configuração

O projeto está configurado com Coverlet para gerar relatórios de cobertura:

```xml
<PackageReference Include="coverlet.collector" Version="6.0.2" />
<PackageReference Include="coverlet.msbuild" Version="6.0.2" />
<PackageReference Include="ReportGenerator" Version="5.3.8" />
```

### Executando Testes com Cobertura

```bash
# Executar testes com cobertura
dotnet test --collect:"XPlat Code Coverage"

# Gerar relatório HTML
reportgenerator -reports:"**\coverage.cobertura.xml" -targetdir:"coverage-report"
```

### Métricas de Cobertura

O projeto mantém alta cobertura de código nos seguintes componentes:
- Command Handlers: >90%
- Query Handlers: >90%
- Validações: >95%
- Exceções: >85%

## Convenções de Nomenclatura

### Classes de Teste

```
[Handler/Query]Test.cs
```

Exemplos:
- `CreateCustomerCommandHandlerTest.cs`
- `SearchProductQueryHandlerTest.cs`

### Métodos de Teste

```
[Handler/Query][Scenario]
```

Exemplos:
- `CreateCustomerCommandHandlerSuccess`
- `SearchProductQueryHandlerNotFound`
- `UpdateCompanyCommandHandlerValidationFailure`

### Atributos de Teste

```csharp
[Fact(DisplayName = "Test description")]
[Trait("Category", "Handler Tests")]
```

## Dados de Teste

### Bogus (Fake Data)

Utilização do Bogus para geração de dados realistas:

```csharp
var faker = new GenerateCustomerFake().CreateValid(1).First();
```

### Dados Fixos

Para cenários específicos, utilização de dados fixos:

```csharp
var customer = Customer.Create(
    "Test Customer",
    "12345678901",
    "test@example.com",
    "Test Description",
    "123456789",
    address
);
```

## Execução dos Testes

### Comandos Básicos

```bash
# Executar todos os testes
dotnet test

# Executar testes de uma categoria específica
dotnet test --filter "Category=Customers"

# Executar com verbosidade
dotnet test --verbosity normal

# Executar em paralelo
dotnet test --parallel
```

### Configuração de CI/CD

Os testes são executados automaticamente no pipeline de CI/CD:

```yaml
- name: Run Unit Tests
  run: |
    dotnet test --no-build --verbosity normal \
    --collect:"XPlat Code Coverage" \
    --results-directory ./coverage
```

## Boas Práticas Implementadas

### 1. Isolamento de Testes
- Cada teste é independente
- Uso de banco em memória
- Limpeza de recursos após execução

### 2. Nomenclatura Clara
- Nomes descritivos para testes
- Organização por funcionalidade
- Uso de traits para categorização

### 3. Cobertura Abrangente
- Cenários de sucesso
- Cenários de falha
- Validações de entrada
- Tratamento de exceções

### 4. Performance
- Testes rápidos (< 100ms cada)
- Execução em paralelo
- Uso eficiente de mocks

### 5. Manutenibilidade
- Classe base reutilizável
- Padrões consistentes
- Documentação inline
- Refatoração contínua

## Troubleshooting

### Problemas Comuns

1. **Testes falhando por dependências**
   - Verificar configuração do ServiceProvider
   - Validar mocks configurados

2. **Problemas de concorrência**
   - Usar GUIDs únicos para banco em memória
   - Evitar estado compartilhado

3. **Cobertura baixa**
   - Adicionar testes para cenários de exceção
   - Testar validações de entrada

### Debugging

```csharp
// Adicionar breakpoints nos testes
[Fact]
public async Task TestMethod()
{
    // Arrange
    var handler = new Handler();
    
    // Act
    var result = await handler.Handle(command, CancellationToken.None);
    
    // Assert - Breakpoint aqui para inspecionar resultado
    result.Should().NotBeNull();
}
```

## Roadmap

### Melhorias Planejadas

1. **Testes de Integração**
   - Implementar testes end-to-end
   - Testes com banco real

2. **Testes de Performance**
   - Benchmarks para handlers críticos
   - Testes de carga

3. **Automação**
   - Geração automática de testes
   - Análise de mutação

4. **Relatórios**
   - Dashboard de cobertura
   - Métricas de qualidade

## Conclusão

O projeto `e-Estoque-API.UnitTest` fornece uma base sólida para garantir a qualidade e confiabilidade da API de controle de estoque. Com alta cobertura de código, padrões consistentes e execução automatizada, os testes são uma parte fundamental do processo de desenvolvimento.

Para contribuir com novos testes, siga as convenções estabelecidas e mantenha o foco na qualidade e manutenibilidade do código de teste.