# 🚀 Guia de Uso - e-Estoque-API

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Autenticação](#autenticação)
3. [Endpoints Principais](#endpoints-principais)
4. [Exemplos de Uso](#exemplos-de-uso)
5. [Códigos de Resposta](#códigos-de-resposta)
6. [Filtros e Paginação](#filtros-e-paginação)
7. [Tratamento de Erros](#tratamento-de-erros)
8. [Boas Práticas](#boas-práticas)

## 🎯 Visão Geral

O e-Estoque-API é uma API RESTful que fornece funcionalidades completas para gerenciamento de estoque empresarial. A API segue os padrões REST e utiliza JSON para comunicação.

### **Base URL**
- **Desenvolvimento**: `http://localhost:5000/api`
- **Produção**: `https://seu-dominio.com/api`

### **Formato de Resposta Padrão**

Todas as respostas seguem o formato:

```json
{
  "success": true,
  "data": {
    // Dados da resposta
  },
  "errors": [],
  "message": "Operação realizada com sucesso"
}
```

### **Content-Type**
- **Request**: `application/json`
- **Response**: `application/json`

## 🔐 Autenticação

### **Tipos de Autenticação**

A API utiliza **JWT (JSON Web Tokens)** para autenticação e autorização.

### **1. Registro de Usuário**

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "usuario@exemplo.com",
  "password": "SenhaSegura123!",
  "confirmPassword": "SenhaSegura123!",
  "firstName": "João",
  "lastName": "Silva",
  "companyId": "uuid-da-empresa"
}
```

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "id": "uuid-do-usuario",
    "email": "usuario@exemplo.com",
    "firstName": "João",
    "lastName": "Silva"
  }
}
```

### **2. Login**

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "usuario@exemplo.com",
  "password": "SenhaSegura123!"
}
```

**Resposta de Sucesso:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "uuid-refresh-token",
    "expiresIn": 3600,
    "user": {
      "id": "uuid-do-usuario",
      "email": "usuario@exemplo.com",
      "firstName": "João",
      "lastName": "Silva",
      "roles": ["User", "Create", "Update"]
    }
  }
}
```

### **3. Refresh Token**

```http
POST /api/auth/refresh_token
Content-Type: application/json

{
  "refreshToken": "uuid-refresh-token"
}
```

### **4. Usando o Token**

Para todas as requisições autenticadas, inclua o token no header:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### **Roles e Permissões**

- **User**: Acesso básico de leitura
- **Create**: Permissão para criar recursos
- **Update**: Permissão para atualizar recursos
- **Delete**: Permissão para excluir recursos
- **Admin**: Acesso total ao sistema

## 📊 Endpoints Principais

### **1. Produtos**

#### **Listar Produtos**
```http
GET /api/products
Authorization: Bearer {token}

# Com filtros
GET /api/products?name=produto&categoryId=uuid&page=1&pageSize=10
```

#### **Obter Produto por ID**
```http
GET /api/products/{id}
Authorization: Bearer {token}
```

#### **Criar Produto**
```http
POST /api/products
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Produto Exemplo",
  "description": "Descrição detalhada do produto",
  "shortDescription": "Descrição curta",
  "price": 99.99,
  "weight": 1.5,
  "height": 10.0,
  "length": 20.0,
  "image": "url-da-imagem",
  "idCategory": "uuid-da-categoria",
  "idCompany": "uuid-da-empresa"
}
```

#### **Atualizar Produto**
```http
PUT /api/products/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Produto Atualizado",
  "description": "Nova descrição",
  "price": 109.99
  // outros campos...
}
```

#### **Excluir Produto**
```http
DELETE /api/products/{id}
Authorization: Bearer {token}
```

### **2. Categorias**

#### **Listar Categorias**
```http
GET /api/categories
Authorization: Bearer {token}
```

#### **Criar Categoria**
```http
POST /api/categories
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Eletrônicos",
  "description": "Produtos eletrônicos",
  "parentCategoryId": "uuid-categoria-pai" // opcional
}
```

### **3. Estoque (Inventário)**

#### **Consultar Estoque**
```http
GET /api/inventories
Authorization: Bearer {token}

# Por produto
GET /api/inventories?productId=uuid-do-produto
```

#### **Movimentação de Estoque**
```http
POST /api/inventories/movement
Authorization: Bearer {token}
Content-Type: application/json

{
  "productId": "uuid-do-produto",
  "quantity": 10,
  "movementType": "IN", // IN (entrada) ou OUT (saída)
  "reason": "Compra de mercadoria",
  "reference": "NF-001"
}
```

### **4. Vendas**

#### **Listar Vendas**
```http
GET /api/sales
Authorization: Bearer {token}

# Com filtros
GET /api/sales?customerId=uuid&startDate=2024-01-01&endDate=2024-12-31
```

#### **Criar Venda**
```http
POST /api/sales
Authorization: Bearer {token}
Content-Type: application/json

{
  "customerId": "uuid-do-cliente",
  "saleDate": "2024-01-15T10:30:00Z",
  "items": [
    {
      "productId": "uuid-do-produto",
      "quantity": 2,
      "unitPrice": 99.99
    }
  ],
  "discount": 10.00,
  "notes": "Venda promocional"
}
```

### **5. Clientes**

#### **Listar Clientes**
```http
GET /api/customers
Authorization: Bearer {token}
```

#### **Criar Cliente**
```http
POST /api/customers
Authorization: Bearer {token}
Content-Type: application/json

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
  }
}
```

### **6. Empresas**

#### **Listar Empresas**
```http
GET /api/companies
Authorization: Bearer {token}
```

#### **Criar Empresa**
```http
POST /api/companies
Authorization: Bearer {token}
Content-Type: application/json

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
  }
}
```

### **7. Impostos**

#### **Listar Impostos**
```http
GET /api/taxes
Authorization: Bearer {token}
```

#### **Criar Imposto**
```http
POST /api/taxes
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "ICMS",
  "rate": 18.0,
  "type": "PERCENTAGE",
  "description": "Imposto sobre Circulação de Mercadorias"
}
```

## 💡 Exemplos de Uso

### **Cenário 1: Cadastro Completo de Produto**

```bash
# 1. Fazer login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@empresa.com",
    "password": "senha123"
  }'

# 2. Criar categoria (usando token obtido)
curl -X POST http://localhost:5000/api/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {seu-token}" \
  -d '{
    "name": "Eletrônicos",
    "description": "Produtos eletrônicos"
  }'

# 3. Criar produto
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {seu-token}" \
  -d '{
    "name": "Smartphone XYZ",
    "description": "Smartphone com 128GB",
    "shortDescription": "Smartphone 128GB",
    "price": 899.99,
    "weight": 0.2,
    "height": 15.0,
    "length": 7.5,
    "idCategory": "{id-da-categoria}",
    "idCompany": "{id-da-empresa}"
  }'

# 4. Adicionar estoque
curl -X POST http://localhost:5000/api/inventories/movement \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {seu-token}" \
  -d '{
    "productId": "{id-do-produto}",
    "quantity": 50,
    "movementType": "IN",
    "reason": "Estoque inicial"
  }'
```

### **Cenário 2: Processamento de Venda**

```bash
# 1. Criar cliente
curl -X POST http://localhost:5000/api/customers \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {seu-token}" \
  -d '{
    "name": "Maria Santos",
    "email": "maria@email.com",
    "phone": "+55 11 99999-8888",
    "document": "987.654.321-00"
  }'

# 2. Processar venda
curl -X POST http://localhost:5000/api/sales \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {seu-token}" \
  -d '{
    "customerId": "{id-do-cliente}",
    "saleDate": "2024-01-15T14:30:00Z",
    "items": [
      {
        "productId": "{id-do-produto}",
        "quantity": 1,
        "unitPrice": 899.99
      }
    ]
  }'
```

## 📄 Códigos de Resposta

### **Códigos de Sucesso**
- **200 OK**: Operação realizada com sucesso
- **201 Created**: Recurso criado com sucesso
- **204 No Content**: Operação realizada, sem conteúdo de retorno

### **Códigos de Erro do Cliente**
- **400 Bad Request**: Dados inválidos na requisição
- **401 Unauthorized**: Token de autenticação inválido ou ausente
- **403 Forbidden**: Usuário não tem permissão para a operação
- **404 Not Found**: Recurso não encontrado
- **409 Conflict**: Conflito de dados (ex: email já cadastrado)
- **422 Unprocessable Entity**: Erro de validação

### **Códigos de Erro do Servidor**
- **500 Internal Server Error**: Erro interno do servidor
- **503 Service Unavailable**: Serviço temporariamente indisponível

### **Exemplo de Resposta de Erro**

```json
{
  "success": false,
  "data": null,
  "errors": [
    {
      "field": "email",
      "message": "Email já está em uso"
    },
    {
      "field": "password",
      "message": "Senha deve ter pelo menos 8 caracteres"
    }
  ],
  "message": "Dados inválidos"
}
```

## 🔍 Filtros e Paginação

### **Paginação**

Todos os endpoints de listagem suportam paginação:

```http
GET /api/products?page=1&pageSize=20
```

**Parâmetros:**
- `page`: Número da página (padrão: 1)
- `pageSize`: Itens por página (padrão: 10, máximo: 100)

**Resposta com Paginação:**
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
  }
}
```

### **Filtros Comuns**

#### **Produtos**
```http
GET /api/products?name=smartphone&categoryId=uuid&minPrice=100&maxPrice=1000
```

#### **Vendas**
```http
GET /api/sales?customerId=uuid&startDate=2024-01-01&endDate=2024-12-31&status=completed
```

#### **Estoque**
```http
GET /api/inventories?productId=uuid&movementType=IN&startDate=2024-01-01
```

### **Ordenação**

```http
GET /api/products?orderBy=name&orderDirection=asc
GET /api/sales?orderBy=saleDate&orderDirection=desc
```

**Parâmetros:**
- `orderBy`: Campo para ordenação
- `orderDirection`: `asc` (crescente) ou `desc` (decrescente)

## ⚠️ Tratamento de Erros

### **Validação de Dados**

A API valida automaticamente todos os dados de entrada. Erros de validação retornam status 422:

```json
{
  "success": false,
  "errors": [
    {
      "field": "price",
      "message": "Preço deve ser maior que zero"
    }
  ]
}
```

### **Tratamento de Exceções**

Erros inesperados são logados e retornam uma resposta genérica:

```json
{
  "success": false,
  "message": "Ocorreu um erro interno. Tente novamente mais tarde.",
  "errors": []
}
```

### **Rate Limiting**

A API implementa rate limiting para prevenir abuso:
- **Limite**: 1000 requisições por hora por IP
- **Headers de resposta**:
  - `X-RateLimit-Limit`: Limite total
  - `X-RateLimit-Remaining`: Requisições restantes
  - `X-RateLimit-Reset`: Timestamp do reset

## ✅ Boas Práticas

### **1. Autenticação**
- Sempre use HTTPS em produção
- Armazene tokens de forma segura
- Implemente refresh de tokens
- Faça logout adequado

### **2. Performance**
- Use paginação para listas grandes
- Implemente cache quando apropriado
- Minimize o número de requisições
- Use filtros para reduzir dados transferidos

### **3. Tratamento de Erros**
- Sempre verifique o status da resposta
- Implemente retry para erros temporários
- Trate timeouts adequadamente
- Mostre mensagens de erro amigáveis

### **4. Monitoramento**
- Monitore métricas de API
- Configure alertas para erros
- Acompanhe performance
- Analise logs regularmente

### **5. Versionamento**
- Use headers de versionamento quando necessário
- Mantenha compatibilidade com versões anteriores
- Documente mudanças breaking

---

**Próximos Passos**:
- Consulte a [Documentação da API](./api-documentation.md) para detalhes completos dos endpoints
- Veja o [Guia de Configuração](./configuration.md) para personalizar a API
- Confira o [Guia de Implantação](./deployment.md) para deploy em produção