# e-Estoque-API.UnitTest

## 📋 Visão Geral

Projeto de testes unitários para a API de controle de estoque, garantindo a qualidade e confiabilidade do código através de uma cobertura abrangente de testes.

## 🚀 Status Atual

- **Total de Testes**: 71
- **Taxa de Sucesso**: 100% (71/71)
- **Tempo de Execução**: ~1.6s
- **Cobertura de Código**: Alta cobertura em todos os módulos

## 🏗️ Estrutura

```
e-Estoque-API.UnitTest/
├── 🔐 Auth/                 # Testes de autenticação (3 handlers)
├── 📂 Categories/           # Testes de categorias (4 handlers)
├── 🏢 Companies/            # Testes de empresas (5 handlers)
├── 👥 Customers/            # Testes de clientes (5 handlers)
├── 📦 Inventories/          # Testes de inventários (3 handlers)
├── 🛍️ Products/             # Testes de produtos (3 handlers)
├── 💰 Sales/                # Testes de vendas (1 handler)
├── 💸 Taxes/                # Testes de impostos (2 handlers)
└── 🔧 BaseTest.cs           # Infraestrutura comum
```

## 🛠️ Tecnologias

- **xUnit**: Framework de testes
- **Moq**: Mocking framework
- **FluentAssertions**: Assertions fluentes
- **Bogus**: Geração de dados fake
- **Entity Framework InMemory**: Banco de dados em memória
- **Coverlet**: Cobertura de código

## ⚡ Execução Rápida

```bash
# Executar todos os testes
dotnet test

# Executar com cobertura
dotnet test --collect:"XPlat Code Coverage"

# Executar categoria específica
dotnet test --filter "Category=Customers"
```

## 📊 Módulos Testados

### Autenticação (Auth)
- ✅ LoginUserCommandHandler
- ✅ RegisterUserCommandHandler  
- ✅ SystemLoginCommandHandler

### Categorias (Categories)
- ✅ CreateCategoryCommandHandler
- ✅ UpdateCategoryCommandHandler
- ✅ GetByIdCategoryQueryHandler
- ✅ SearchCategoryQueryHandler

### Empresas (Companies)
- ✅ CreateCompanyCommandHandler
- ✅ UpdateCompanyCommandHandler
- ✅ DeleteCompanyCommandHandler
- ✅ GetByIdCompanyQueryHandler
- ✅ SearchCompanyQueryHandler

### Clientes (Customers)
- ✅ CreateCustomerCommandHandler
- ✅ UpdateCustomerCommandHandler
- ✅ DeleteCustomerCommandHandler
- ✅ GetByIdCustomerQueryHandler
- ✅ SearchCustomerQueryHandler

### Inventários (Inventories)
- ✅ CreateInventoryCommandHandler
- ✅ UpdateInventoryCommandHandler
- ✅ DeleteInventoryCommandHandler

### Produtos (Products)
- ✅ CreateProductCommandHandler
- ✅ UpdateProductCommandHandler
- ✅ SearchProductQueryHandler

### Vendas (Sales)
- ✅ CreateSaleCommandHandler

### Impostos (Taxes)
- ✅ CreateTaxCommandHandler
- ✅ UpdateTaxCommandHandler

## 🎯 Padrões de Teste

Todos os testes seguem o padrão **AAA**:

```csharp
[Fact]
public async Task HandlerMethodSuccess()
{
    // Arrange - Preparação
    var mock = new Mock<IRepository>();
    var handler = new Handler(mock.Object);
    
    // Act - Execução
    var result = await handler.Handle(command, CancellationToken.None);
    
    // Assert - Verificação
    result.Should().NotBeNull();
}
```

## 🔍 Cenários Cobertos

- ✅ **Cenários de Sucesso**: Fluxos principais funcionando
- ✅ **Cenários de Falha**: Tratamento de erros
- ✅ **Validações**: Entrada de dados inválidos
- ✅ **Exceções**: Comportamento em situações excepcionais
- ✅ **Integrações**: Mocks de dependências externas

## 📈 Métricas de Qualidade

- **Tempo Médio por Teste**: <50ms
- **Isolamento**: 100% (sem dependências entre testes)
- **Determinismo**: 100% (resultados consistentes)
- **Manutenibilidade**: Alta (padrões consistentes)

## 🔧 Configuração Local

1. **Pré-requisitos**:
   - .NET 8.0 SDK
   - Visual Studio 2022 ou VS Code

2. **Executar Testes**:
   ```bash
   cd e-Estoque-API.UnitTest
   dotnet test
   ```

3. **Gerar Relatório de Cobertura**:
   ```bash
   dotnet test --collect:"XPlat Code Coverage"
   reportgenerator -reports:"**\coverage.cobertura.xml" -targetdir:"coverage-report"
   ```

## 📚 Documentação Completa

Para documentação detalhada, consulte: [docs/unit-testing.md](../docs/unit-testing.md)

## 🤝 Contribuindo

1. Siga os padrões estabelecidos
2. Mantenha cobertura alta (>90%)
3. Use nomenclatura descritiva
4. Implemente cenários de sucesso e falha
5. Execute todos os testes antes do commit

## 📞 Suporte

Para dúvidas ou problemas:
- Consulte a documentação completa
- Verifique os exemplos existentes
- Analise os padrões implementados

---

**Status**: ✅ Todos os testes passando | **Última Atualização**: Dezembro 2024