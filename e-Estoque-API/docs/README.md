# e-Estoque-API - Documentação

Bem-vindo à documentação completa do sistema e-Estoque-API, uma solução robusta para gerenciamento de estoque desenvolvida com .NET 8 seguindo os princípios de Clean Architecture, Domain-Driven Design (DDD) e Command Query Responsibility Segregation (CQRS).

## 📚 Índice da Documentação

### 🏗️ Arquitetura
- [**Guia de Arquitetura**](./architecture.md) - Estrutura detalhada do projeto, padrões e princípios utilizados

### 👨‍💻 Para Desenvolvedores
- [**Guia do Desenvolvedor**](./developer-guide.md) - Manual completo para novos desenvolvedores
- [**Configuração do Ambiente**](./environment-setup.md) - Requisitos e configuração do ambiente de desenvolvimento
- [**Testes Unitários**](./unit-testing.md) - Documentação completa dos testes unitários

### 🚀 Uso e Implantação
- [**Guia de Uso**](./usage-guide.md) - Como utilizar o sistema e suas funcionalidades
- [**Configurações**](./configuration.md) - Todas as configurações disponíveis
- [**Guia de Implantação**](./deployment.md) - Processo completo de deployment

### 📡 APIs e Integrações
- [**Documentação da API**](./api-documentation.md) - Endpoints, contratos e exemplos

### 📊 Observabilidade
- [**Monitoramento e Observabilidade**](./observability.md) - Métricas, logs e rastreamento

## 🎯 Visão Geral do Projeto

O e-Estoque-API é um sistema de gerenciamento de estoque empresarial que oferece:

- **Gestão de Produtos**: Cadastro, atualização e controle de produtos
- **Controle de Inventário**: Movimentações de entrada e saída
- **Gestão de Categorias**: Organização hierárquica de produtos
- **Controle de Empresas**: Multi-tenancy para diferentes organizações
- **Gestão de Clientes**: Cadastro e relacionamento com clientes
- **Controle de Vendas**: Processamento e histórico de vendas
- **Sistema de Impostos**: Cálculo automático de tributos
- **Autenticação e Autorização**: Segurança robusta com JWT

## 🛠️ Tecnologias Principais

- **.NET 8**: Framework principal
- **Entity Framework Core**: ORM para acesso a dados
- **PostgreSQL**: Banco de dados principal
- **Redis**: Cache distribuído
- **RabbitMQ**: Message broker para comunicação assíncrona
- **Docker**: Containerização
- **Prometheus & Grafana**: Monitoramento e métricas
- **Serilog**: Logging estruturado
- **OpenTelemetry**: Observabilidade distribuída

## 🏃‍♂️ Início Rápido

1. **Clone o repositório**
2. **Configure o ambiente** seguindo o [Guia do Desenvolvedor](./developer-guide.md)
3. **Execute com Docker**: `docker-compose up -d`
4. **Acesse a API**: `http://localhost:5000`
5. **Monitore com Grafana**: `http://localhost:3000`

## 📞 Suporte

Para dúvidas, problemas ou contribuições, consulte a documentação específica de cada seção ou entre em contato com a equipe de desenvolvimento.

---

**Última atualização**: Janeiro 2025  
**Versão da documentação**: 1.0