# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

e-Estoque-API is a .NET 8 inventory management system API built with Clean Architecture, Domain-Driven Design (DDD), and CQRS patterns.

## Build and Run Commands

```bash
# Restore dependencies
dotnet restore

# Build the solution
dotnet build

# Run the API
dotnet run --project e-Estoque-API.API

# Run with hot reload
dotnet watch run --project e-Estoque-API.API
```

## Database Commands

```bash
# Apply migrations
dotnet ef database update --project e-Estoque-API.Infrastructure --startup-project e-Estoque-API.API

# Add a new migration
dotnet ef migrations add MigrationName --project e-Estoque-API.Infrastructure --startup-project e-Estoque-API.API
```

## Test Commands

```bash
# Run all tests
dotnet test

# Run tests with code coverage
dotnet test --collect:"XPlat Code Coverage"

# Run tests by category
dotnet test --filter "Category=Unit"
dotnet test --filter "Category=Integration"

# Run tests in watch mode
dotnet watch test
```

## Infrastructure

The project uses Docker Compose to run dependencies:

```bash
# Start all infrastructure services
docker-compose up -d
```

Key services available:
- **API**: http://localhost:5000 (HTTP), https://localhost:5001 (HTTPS)
- **Swagger**: http://localhost:5000/swagger
- **PostgreSQL**: Port 5432
- **Redis**: Port 6379
- **RabbitMQ**: http://localhost:15672
- **Keycloak**: http://localhost:8080
- **Grafana**: http://localhost:3000
- **Prometheus**: http://localhost:9090

## Architecture

### Project Structure

```
e-Estoque-API/
├── e-Estoque-API.API/           # Presentation Layer (Controllers, Middlewares)
├── e-Estoque-API.Application/   # Application Layer (CQRS Commands/Queries)
├── e-Estoque-API.Core/          # Domain Layer (Entities, Events, Interfaces)
├── e-Estoque-API.Infrastructure/# Infrastructure Layer (EF Core, RabbitMQ)
├── e-Estoque-API.UnitTest/      # Unit tests
└── e-Estoque-API.IntegrationTest/
```

### Key Patterns

- **CQRS**: Commands and Queries are separated using MediatR
  - Commands: `e_Estoque_API.Application/[Feature]/Commands/`
  - Queries: `e_Estoque_API.Application/[Feature]/Queries/`
  - Handlers: `e_Estoque_API.Application/[Feature]/Handlers/`

- **Repository Pattern**: Interfaces in Core, implementations in Infrastructure

- **Domain Entities**: Located in `e-Estoque-API.Core/Entities/`, extend `Entity` or `AggregateRoot`

- **Pipeline Behaviors**: Validation, logging, and exception handling via MediatR

### Bounded Contexts

1. **Product Management** - Products, Categories
2. **Inventory Management** - Stock control
3. **Sales Management** - Sales, SaleProducts
4. **Customer Management** - Customers
5. **Company Management** - Multi-tenancy
6. **Tax Management** - Tax calculations

### Data Flow

```
Controller → Command/Query → MediatR → Handler → Repository → Database
                                    ↓
                              Domain Events → Message Bus (RabbitMQ)
```

## Environment Configuration

Copy `.env.example` to `.env` and configure:
- PostgreSQL credentials
- Redis password
- RabbitMQ credentials
- Keycloak admin credentials
- Grafana credentials

## API Endpoints

The API follows RESTful patterns and supports:
- Standard CRUD operations
- OData for advanced filtering/pagination
- JWT authentication via Keycloak

All endpoints are documented in Swagger at `/swagger`.
