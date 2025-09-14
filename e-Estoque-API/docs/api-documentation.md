# 📚 Documentação da API - e-Estoque-API

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Autenticação e Autorização](#autenticação-e-autorização)
3. [Estrutura de Resposta](#estrutura-de-resposta)
4. [Endpoints de Autenticação](#endpoints-de-autenticação)
5. [Endpoints de Produtos](#endpoints-de-produtos)
6. [Endpoints de Categorias](#endpoints-de-categorias)
7. [Endpoints de Clientes](#endpoints-de-clientes)
8. [Endpoints de Vendas](#endpoints-de-vendas)
9. [Endpoints de Estoque](#endpoints-de-estoque)
10. [Endpoints de Empresas](#endpoints-de-empresas)
11. [Endpoints de Impostos](#endpoints-de-impostos)
12. [Códigos de Status](#códigos-de-status)
13. [Exemplos de Integração](#exemplos-de-integração)
14. [Rate Limiting](#rate-limiting)
15. [Versionamento](#versionamento)

## 🎯 Visão Geral

A e-Estoque-API é uma API RESTful construída com .NET 8 que fornece funcionalidades completas para gerenciamento de estoque empresarial. A API segue os princípios REST, utiliza CQRS (Command Query Responsibility Segregation) e implementa autenticação baseada em JWT.

### **Características Principais**

- **Arquitetura**: Clean Architecture + DDD + CQRS
- **Autenticação**: JWT com Keycloak
- **Autorização**: Role-based (RBAC)
- **Formato**: JSON
- **Protocolo**: HTTP/HTTPS
- **Documentação**: OpenAPI/Swagger
- **Versionamento**: Semantic Versioning

### **Base URLs**

| Ambiente | URL | Descrição |
|----------|-----|----------|
| **Desenvolvimento** | `http://localhost:5000/api` | Ambiente local |
| **Homologação** | `https://api-hml.eestoque.com/api` | Ambiente de testes |
| **Produção** | `https://api.eestoque.com/api` | Ambiente de produção |

### **Recursos Disponíveis**

| Recurso | Endpoint Base | Descrição |
|---------|---------------|----------|
| **Autenticação** | `/auth` | Login, registro e refresh de tokens |
| **Produtos** | `/products` | Gerenciamento de produtos |
| **Categorias** | `/categories` | Gerenciamento de categorias |
| **Clientes** | `/customers` | Gerenciamento de clientes |
| **Vendas** | `/sales` | Gerenciamento de vendas |
| **Estoque** | `/inventories` | Gerenciamento de estoque |
| **Empresas** | `/companies` | Gerenciamento de empresas |
| **Impostos** | `/taxes` | Gerenciamento de impostos |

## 🔐 Autenticação e Autorização

### **Fluxo de Autenticação**

1. **Registro/Login** → Obter `access_token` e `refresh_token`
2. **Requisições** → Incluir `Authorization: Bearer {access_token}`
3. **Renovação** → Usar `refresh_token` quando `access_token` expirar

### **Roles Disponíveis**

| Role | Descrição | Permissões |
|------|-----------|------------|
| **User** | Usuário básico | Leitura de recursos próprios |
| **Create** | Criação de recursos | User + Criar novos recursos |
| **Update** | Atualização de recursos | Create + Atualizar recursos |
| **Delete** | Exclusão de recursos | Update + Excluir recursos |
| **Admin** | Administrador | Acesso total ao sistema |

### **Header de Autenticação**

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 📄 Estrutura de Resposta

### **Resposta de Sucesso**

```json
{
  "success": true,
  "data": {
    // Dados da resposta
  },
  "errors": [],
  "message": "Operação realizada com sucesso",
  "timestamp": "2024-01-15T10:30:00Z",
  "requestId": "uuid-da-requisicao"
}
```

### **Resposta de Erro**

```json
{
  "success": false,
  "data": null,
  "errors": [
    {
      "field": "email",
      "message": "Email é obrigatório",
      "code": "REQUIRED_FIELD"
    }
  ],
  "message": "Dados inválidos",
  "timestamp": "2024-01-15T10:30:00Z",
  "requestId": "uuid-da-requisicao"
}
```

### **Resposta com Paginação**

```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "currentPage": 1,
      "pageSize": 20,
      "totalItems": 150,
      "totalPages": 8,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  },
  "errors": [],
  "message": "Consulta realizada com sucesso"
}
```

## 🔑 Endpoints de Autenticação

### **POST /api/auth/register**

Registra um novo usuário no sistema.

**Permissões**: Público (sem autenticação)

**Request Body**:
```json
{
  "email": "usuario@exemplo.com",
  "password": "SenhaSegura123!",
  "confirmPassword": "SenhaSegura123!",
  "firstName": "João",
  "lastName": "Silva",
  "companyId": "uuid-da-empresa",
  "phone": "+55 11 99999-9999",
  "document": "123.456.789-00"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "id": "uuid-do-usuario",
    "email": "usuario@exemplo.com",
    "firstName": "João",
    "lastName": "Silva",
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### **POST /api/auth/login**

Realiza login e retorna tokens de acesso.

**Permissões**: Público (sem autenticação)

**Request Body**:
```json
{
  "email": "usuario@exemplo.com",
  "password": "SenhaSegura123!"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "uuid-refresh-token",
    "expiresIn": 3600,
    "tokenType": "Bearer",
    "user": {
      "id": "uuid-do-usuario",
      "email": "usuario@exemplo.com",
      "firstName": "João",
      "lastName": "Silva",
      "roles": ["User", "Create"],
      "companyId": "uuid-da-empresa"
    }
  }
}
```

### **POST /api/auth/refresh_token**

Renova o token de acesso usando o refresh token.

**Permissões**: Público (sem autenticação)

**Request Body**:
```json
{
  "refreshToken": "uuid-refresh-token"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "accessToken": "novo-access-token",
    "refreshToken": "novo-refresh-token",
    "expiresIn": 3600,
    "tokenType": "Bearer"
  }
}
```

## 📦 Endpoints de Produtos

### **GET /api/products**

Lista produtos com filtros e paginação.

**Permissões**: `User`

**Query Parameters**:
- `name` (string): Filtro por nome
- `categoryId` (uuid): Filtro por categoria
- `minPrice` (decimal): Preço mínimo
- `maxPrice` (decimal): Preço máximo
- `isActive` (boolean): Status ativo/inativo
- `page` (int): Número da página (padrão: 1)
- `pageSize` (int): Itens por página (padrão: 10, máx: 100)
- `orderBy` (string): Campo para ordenação
- `orderDirection` (string): `asc` ou `desc`

**Exemplo de Request**:
```http
GET /api/products?name=smartphone&categoryId=uuid&page=1&pageSize=20&orderBy=name&orderDirection=asc
Authorization: Bearer {token}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid-do-produto",
        "name": "Smartphone XYZ",
        "description": "Smartphone com 128GB de armazenamento",
        "shortDescription": "Smartphone 128GB",
        "price": 899.99,
        "weight": 0.2,
        "height": 15.0,
        "length": 7.5,
        "image": "https://exemplo.com/imagem.jpg",
        "isActive": true,
        "category": {
          "id": "uuid-da-categoria",
          "name": "Eletrônicos"
        },
        "company": {
          "id": "uuid-da-empresa",
          "name": "Minha Empresa"
        },
        "createdAt": "2024-01-15T10:30:00Z",
        "updatedAt": "2024-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "pageSize": 20,
      "totalItems": 150,
      "totalPages": 8,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  }
}
```

### **GET /api/products/{id}**

Obter produto por ID.

**Permissões**: `User`

**Path Parameters**:
- `id` (uuid): ID do produto

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "id": "uuid-do-produto",
    "name": "Smartphone XYZ",
    "description": "Descrição completa do produto...",
    "shortDescription": "Smartphone 128GB",
    "price": 899.99,
    "weight": 0.2,
    "height": 15.0,
    "length": 7.5,
    "image": "https://exemplo.com/imagem.jpg",
    "isActive": true,
    "category": {
      "id": "uuid-da-categoria",
      "name": "Eletrônicos",
      "description": "Produtos eletrônicos"
    },
    "company": {
      "id": "uuid-da-empresa",
      "name": "Minha Empresa"
    },
    "inventory": {
      "quantity": 50,
      "reservedQuantity": 5,
      "availableQuantity": 45
    },
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

### **POST /api/products**

Criar novo produto.

**Permissões**: `Create`

**Request Body**:
```json
{
  "name": "Produto Exemplo",
  "description": "Descrição detalhada do produto",
  "shortDescription": "Descrição curta",
  "price": 99.99,
  "weight": 1.5,
  "height": 10.0,
  "length": 20.0,
  "image": "https://exemplo.com/imagem.jpg",
  "idCategory": "uuid-da-categoria",
  "idCompany": "uuid-da-empresa",
  "isActive": true
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "id": "uuid-do-novo-produto"
  },
  "message": "Produto criado com sucesso"
}
```

### **PUT /api/products/{id}**

Atualizar produto existente.

**Permissões**: `Update`

**Path Parameters**:
- `id` (uuid): ID do produto

**Request Body**: (mesmo formato do POST)

**Response (200 OK)**:
```json
{
  "success": true,
  "data": null,
  "message": "Produto atualizado com sucesso"
}
```

### **DELETE /api/products/{id}**

Excluir produto.

**Permissões**: `Delete`

**Path Parameters**:
- `id` (uuid): ID do produto

**Response (200 OK)**:
```json
{
  "success": true,
  "data": null,
  "message": "Produto excluído com sucesso"
}
```

## 📂 Endpoints de Categorias

### **GET /api/categories**

Listar categorias.

**Permissões**: `User`

**Query Parameters**:
- `name` (string): Filtro por nome
- `parentId` (uuid): Filtro por categoria pai
- `isActive` (boolean): Status ativo/inativo
- `page` (int): Número da página
- `pageSize` (int): Itens por página

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid-da-categoria",
        "name": "Eletrônicos",
        "description": "Produtos eletrônicos",
        "parentCategory": null,
        "subCategories": [
          {
            "id": "uuid-subcategoria",
            "name": "Smartphones"
          }
        ],
        "productsCount": 25,
        "isActive": true,
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

### **GET /api/categories/{id}**

Obter categoria por ID.

**Permissões**: `User`

### **POST /api/categories**

Criar nova categoria.

**Permissões**: `Create`

**Request Body**:
```json
{
  "name": "Nova Categoria",
  "description": "Descrição da categoria",
  "parentCategoryId": "uuid-categoria-pai", // opcional
  "isActive": true
}
```

### **PUT /api/categories/{id}**

Atualizar categoria.

**Permissões**: `Update`

### **DELETE /api/categories/{id}**

Excluir categoria.

**Permissões**: `Delete`

## 👥 Endpoints de Clientes

### **GET /api/customers**

Listar clientes.

**Permissões**: `User`

**Query Parameters**:
- `name` (string): Filtro por nome
- `email` (string): Filtro por email
- `document` (string): Filtro por documento
- `isActive` (boolean): Status ativo/inativo
- `page` (int): Número da página
- `pageSize` (int): Itens por página

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid-do-cliente",
        "name": "João Silva",
        "email": "joao@exemplo.com",
        "phone": "+55 11 99999-9999",
        "document": "123.456.789-00",
        "address": {
          "street": "Rua das Flores, 123",
          "city": "São Paulo",
          "state": "SP",
          "zipCode": "01234-567",
          "country": "Brasil"
        },
        "totalPurchases": 5,
        "totalSpent": 2500.00,
        "lastPurchase": "2024-01-10T14:30:00Z",
        "isActive": true,
        "createdAt": "2024-01-01T10:00:00Z"
      }
    ]
  }
}
```

### **GET /api/customers/{id}**

Obter cliente por ID.

**Permissões**: `User`

### **POST /api/customers**

Criar novo cliente.

**Permissões**: `Create`

**Request Body**:
```json
{
  "name": "João Silva",
  "email": "joao@exemplo.com",
  "phone": "+55 11 99999-9999",
  "document": "123.456.789-00",
  "address": {
    "street": "Rua das Flores, 123",
    "city": "São Paulo",
    "state": "SP",
    "zipCode": "01234-567",
    "country": "Brasil"
  },
  "isActive": true
}
```

### **PUT /api/customers/{id}**

Atualizar cliente.

**Permissões**: `Update`

### **DELETE /api/customers/{id}**

Excluir cliente.

**Permissões**: `Delete`

## 💰 Endpoints de Vendas

### **GET /api/sales**

Listar vendas.

**Permissões**: `User`

**Query Parameters**:
- `customerId` (uuid): Filtro por cliente
- `startDate` (datetime): Data inicial
- `endDate` (datetime): Data final
- `status` (string): Status da venda
- `minTotal` (decimal): Valor mínimo
- `maxTotal` (decimal): Valor máximo
- `page` (int): Número da página
- `pageSize` (int): Itens por página

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid-da-venda",
        "saleNumber": "VND-2024-001",
        "customer": {
          "id": "uuid-do-cliente",
          "name": "João Silva",
          "email": "joao@exemplo.com"
        },
        "saleDate": "2024-01-15T14:30:00Z",
        "items": [
          {
            "id": "uuid-do-item",
            "product": {
              "id": "uuid-do-produto",
              "name": "Smartphone XYZ"
            },
            "quantity": 1,
            "unitPrice": 899.99,
            "totalPrice": 899.99
          }
        ],
        "subtotal": 899.99,
        "discount": 50.00,
        "taxes": 89.99,
        "total": 939.98,
        "status": "completed",
        "paymentMethod": "credit_card",
        "notes": "Venda promocional",
        "createdAt": "2024-01-15T14:30:00Z"
      }
    ]
  }
}
```

### **GET /api/sales/{id}**

Obter venda por ID.

**Permissões**: `User`

### **POST /api/sales**

Criar nova venda.

**Permissões**: `Create`

**Request Body**:
```json
{
  "customerId": "uuid-do-cliente",
  "saleDate": "2024-01-15T14:30:00Z",
  "items": [
    {
      "productId": "uuid-do-produto",
      "quantity": 2,
      "unitPrice": 99.99
    }
  ],
  "discount": 10.00,
  "paymentMethod": "credit_card",
  "notes": "Observações da venda"
}
```

### **PUT /api/sales/{id}**

Atualizar venda.

**Permissões**: `Update`

### **DELETE /api/sales/{id}**

Cancelar venda.

**Permissões**: `Delete`

## 📊 Endpoints de Estoque

### **GET /api/inventories**

Consultar estoque.

**Permissões**: `User`

**Query Parameters**:
- `productId` (uuid): Filtro por produto
- `movementType` (string): `IN` ou `OUT`
- `startDate` (datetime): Data inicial
- `endDate` (datetime): Data final
- `reason` (string): Motivo da movimentação
- `page` (int): Número da página
- `pageSize` (int): Itens por página

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid-do-movimento",
        "product": {
          "id": "uuid-do-produto",
          "name": "Smartphone XYZ"
        },
        "movementType": "IN",
        "quantity": 10,
        "previousQuantity": 40,
        "currentQuantity": 50,
        "reason": "Compra de mercadoria",
        "reference": "NF-001",
        "user": {
          "id": "uuid-do-usuario",
          "name": "João Silva"
        },
        "createdAt": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

### **GET /api/inventories/{id}**

Obter movimentação por ID.

**Permissões**: `User`

### **POST /api/inventories**

Criar movimentação de estoque.

**Permissões**: `Create`

**Request Body**:
```json
{
  "productId": "uuid-do-produto",
  "movementType": "IN", // "IN" para entrada, "OUT" para saída
  "quantity": 10,
  "reason": "Compra de mercadoria",
  "reference": "NF-001", // opcional
  "notes": "Observações" // opcional
}
```

### **GET /api/inventories/current**

Obter estoque atual de todos os produtos.

**Permissões**: `User`

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "product": {
          "id": "uuid-do-produto",
          "name": "Smartphone XYZ"
        },
        "currentQuantity": 50,
        "reservedQuantity": 5,
        "availableQuantity": 45,
        "minimumStock": 10,
        "isLowStock": false,
        "lastMovement": "2024-01-15T10:30:00Z"
      }
    ]
  }
}
```

## 🏢 Endpoints de Empresas

### **GET /api/companies**

Listar empresas.

**Permissões**: `User`

### **GET /api/companies/{id}**

Obter empresa por ID.

**Permissões**: `User`

### **POST /api/companies**

Criar nova empresa.

**Permissões**: `Create`

**Request Body**:
```json
{
  "name": "Minha Empresa LTDA",
  "document": "12.345.678/0001-90",
  "email": "contato@minhaempresa.com",
  "phone": "+55 11 3333-4444",
  "address": {
    "street": "Av. Paulista, 1000",
    "city": "São Paulo",
    "state": "SP",
    "zipCode": "01310-100",
    "country": "Brasil"
  },
  "isActive": true
}
```

### **PUT /api/companies/{id}**

Atualizar empresa.

**Permissões**: `Update`

### **DELETE /api/companies/{id}**

Excluir empresa.

**Permissões**: `Delete`

## 💸 Endpoints de Impostos

### **GET /api/taxes**

Listar impostos.

**Permissões**: `User`

### **GET /api/taxes/{id}**

Obter imposto por ID.

**Permissões**: `User`

### **POST /api/taxes**

Criar novo imposto.

**Permissões**: `Create`

**Request Body**:
```json
{
  "name": "ICMS",
  "rate": 18.0,
  "type": "PERCENTAGE", // "PERCENTAGE" ou "FIXED"
  "description": "Imposto sobre Circulação de Mercadorias",
  "isActive": true
}
```

### **PUT /api/taxes/{id}**

Atualizar imposto.

**Permissões**: `Update`

### **DELETE /api/taxes/{id}**

Excluir imposto.

**Permissões**: `Delete`

## 📊 Códigos de Status

### **Códigos de Sucesso**

| Código | Descrição | Uso |
|--------|-----------|-----|
| **200** | OK | Operação realizada com sucesso |
| **201** | Created | Recurso criado com sucesso |
| **204** | No Content | Operação realizada, sem conteúdo |

### **Códigos de Erro do Cliente**

| Código | Descrição | Uso |
|--------|-----------|-----|
| **400** | Bad Request | Dados inválidos na requisição |
| **401** | Unauthorized | Token inválido ou ausente |
| **403** | Forbidden | Sem permissão para a operação |
| **404** | Not Found | Recurso não encontrado |
| **409** | Conflict | Conflito de dados |
| **422** | Unprocessable Entity | Erro de validação |
| **429** | Too Many Requests | Rate limit excedido |

### **Códigos de Erro do Servidor**

| Código | Descrição | Uso |
|--------|-----------|-----|
| **500** | Internal Server Error | Erro interno do servidor |
| **502** | Bad Gateway | Erro de gateway |
| **503** | Service Unavailable | Serviço indisponível |
| **504** | Gateway Timeout | Timeout de gateway |

## 🔧 Exemplos de Integração

### **JavaScript/Node.js**

```javascript
const axios = require('axios');

class EEstoqueAPI {
  constructor(baseURL, token) {
    this.client = axios.create({
      baseURL,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
  }

  async getProducts(filters = {}) {
    try {
      const response = await this.client.get('/products', { params: filters });
      return response.data;
    } catch (error) {
      throw new Error(`Erro ao buscar produtos: ${error.response?.data?.message}`);
    }
  }

  async createProduct(productData) {
    try {
      const response = await this.client.post('/products', productData);
      return response.data;
    } catch (error) {
      throw new Error(`Erro ao criar produto: ${error.response?.data?.message}`);
    }
  }

  async createSale(saleData) {
    try {
      const response = await this.client.post('/sales', saleData);
      return response.data;
    } catch (error) {
      throw new Error(`Erro ao criar venda: ${error.response?.data?.message}`);
    }
  }
}

// Uso
const api = new EEstoqueAPI('https://api.eestoque.com/api', 'seu-token');

// Buscar produtos
api.getProducts({ name: 'smartphone', page: 1, pageSize: 10 })
  .then(data => console.log(data))
  .catch(error => console.error(error));
```

### **Python**

```python
import requests
from typing import Dict, Any, Optional

class EEstoqueAPI:
    def __init__(self, base_url: str, token: str):
        self.base_url = base_url
        self.headers = {
            'Authorization': f'Bearer {token}',
            'Content-Type': 'application/json'
        }
    
    def get_products(self, filters: Optional[Dict] = None) -> Dict[str, Any]:
        """Buscar produtos com filtros opcionais"""
        url = f"{self.base_url}/products"
        response = requests.get(url, headers=self.headers, params=filters)
        response.raise_for_status()
        return response.json()
    
    def create_product(self, product_data: Dict[str, Any]) -> Dict[str, Any]:
        """Criar novo produto"""
        url = f"{self.base_url}/products"
        response = requests.post(url, headers=self.headers, json=product_data)
        response.raise_for_status()
        return response.json()
    
    def create_sale(self, sale_data: Dict[str, Any]) -> Dict[str, Any]:
        """Criar nova venda"""
        url = f"{self.base_url}/sales"
        response = requests.post(url, headers=self.headers, json=sale_data)
        response.raise_for_status()
        return response.json()

# Uso
api = EEstoqueAPI('https://api.eestoque.com/api', 'seu-token')

# Buscar produtos
try:
    products = api.get_products({'name': 'smartphone', 'page': 1, 'pageSize': 10})
    print(products)
except requests.exceptions.RequestException as e:
    print(f"Erro: {e}")
```

### **C#**

```csharp
using System;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

public class EEstoqueAPI
{
    private readonly HttpClient _httpClient;
    private readonly string _baseUrl;

    public EEstoqueAPI(string baseUrl, string token)
    {
        _baseUrl = baseUrl;
        _httpClient = new HttpClient();
        _httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {token}");
    }

    public async Task<T> GetAsync<T>(string endpoint, object parameters = null)
    {
        var url = $"{_baseUrl}/{endpoint}";
        if (parameters != null)
        {
            var queryString = string.Join("&", 
                parameters.GetType().GetProperties()
                .Select(p => $"{p.Name}={p.GetValue(parameters)}"));
            url += $"?{queryString}";
        }

        var response = await _httpClient.GetAsync(url);
        response.EnsureSuccessStatusCode();
        
        var json = await response.Content.ReadAsStringAsync();
        return JsonSerializer.Deserialize<T>(json);
    }

    public async Task<T> PostAsync<T>(string endpoint, object data)
    {
        var url = $"{_baseUrl}/{endpoint}";
        var json = JsonSerializer.Serialize(data);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        var response = await _httpClient.PostAsync(url, content);
        response.EnsureSuccessStatusCode();
        
        var responseJson = await response.Content.ReadAsStringAsync();
        return JsonSerializer.Deserialize<T>(responseJson);
    }
}

// Uso
var api = new EEstoqueAPI("https://api.eestoque.com/api", "seu-token");

// Buscar produtos
var products = await api.GetAsync<ProductResponse>("products", new { name = "smartphone", page = 1 });
```

## ⚡ Rate Limiting

A API implementa rate limiting para prevenir abuso:

### **Limites por Endpoint**

| Endpoint | Limite | Janela |
|----------|--------|--------|
| **Autenticação** | 10 req/min | Por IP |
| **Leitura** | 1000 req/hora | Por usuário |
| **Escrita** | 100 req/hora | Por usuário |
| **Global** | 10000 req/hora | Por IP |

### **Headers de Resposta**

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1642694400
X-RateLimit-Window: 3600
```

### **Resposta de Rate Limit Excedido**

```json
{
  "success": false,
  "data": null,
  "errors": [
    {
      "code": "RATE_LIMIT_EXCEEDED",
      "message": "Limite de requisições excedido. Tente novamente em 60 segundos."
    }
  ],
  "message": "Rate limit excedido",
  "retryAfter": 60
}
```

## 🔄 Versionamento

A API utiliza versionamento semântico:

### **Estratégia de Versionamento**

- **URL Path**: `/api/v1/products`, `/api/v2/products`
- **Header**: `API-Version: 1.0`
- **Query Parameter**: `?version=1.0`

### **Versões Disponíveis**

| Versão | Status | Suporte até | Mudanças |
|--------|--------|-------------|----------|
| **v1.0** | Atual | 2025-12-31 | Versão inicial |
| **v1.1** | Desenvolvimento | - | Novos endpoints |

### **Política de Depreciação**

1. **Aviso**: 6 meses antes da depreciação
2. **Depreciação**: Versão marcada como deprecated
3. **Remoção**: 12 meses após depreciação

---

## 📞 Suporte e Recursos

### **Documentação Adicional**

- [Guia de Arquitetura](./architecture.md)
- [Guia do Desenvolvedor](./developer-guide.md)
- [Guia de Uso](./usage-guide.md)
- [Guia de Implantação](./deployment.md)

### **Ferramentas de Desenvolvimento**

- **Swagger UI**: `http://localhost:5000/swagger`
- **Postman Collection**: Disponível no repositório
- **OpenAPI Spec**: `http://localhost:5000/swagger/v1/swagger.json`

### **Suporte Técnico**

- **Issues**: GitHub Issues
- **Documentação**: Wiki do projeto
- **Exemplos**: Pasta `/examples` no repositório

**Última atualização**: Janeiro 2024
**Versão da API**: 1.0.0