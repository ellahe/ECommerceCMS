# Backend Architecture

## 1. Overview

The E-Commerce CMS backend is built using Clean Architecture, Pragmatic Domain-Driven Design (DDD), and CQRS.

The architecture is designed to support a multi-store e-commerce platform with strong tenant isolation, maintainability, testability, and scalability.

## 2. Technology Stack

- Framework: ASP.NET Core 11
- Language: C#
- Architecture: Clean Architecture
- Domain Modeling: Pragmatic DDD
- Application Pattern: CQRS
- Write Operations: Entity Framework Core
- Read Operations: Dapper
- Database: PostgreSQL
- Testing: xUnit

## 3. Solution Structure

```text
backend/
├── src/
│   ├── ECommerce.API/
│   ├── ECommerce.Application/
│   ├── ECommerce.Domain/
│   └── ECommerce.Infrastructure/
├── tests/
│   ├── ECommerce.UnitTests/
│   └── ECommerce.IntegrationTests/
├── docs/
└── ECommerce.slnx
```

### ECommerce.Domain
Contains:
- Entities
- Value Objects
- Aggregates
- Domain Events
- Business Rules
- Domain Exceptions

This layer must not depend on other application layers or infrastructure.

### ECommerce.Application
Contains:
- Commands
- Queries
- Command and Query Handlers
- Application Services
- DTOs
- Interfaces and Abstractions
- Validation Rules

Depends on Domain.

### ECommerce.Infrastructure
Contains:
- EF Core DbContext
- Entity Configurations
- Database Migrations
- Dapper Implementations
- Repository Implementations when needed
- External Service Integrations

Implements abstractions defined by the Application layer.

### ECommerce.API
Contains:
- HTTP Endpoints
- Middleware
- Authentication and Authorization Configuration
- Dependency Injection Composition
- API Configuration

Must remain thin and delegate business operations to Application.

## 4. Dependency Rules

The dependency direction must remain:

- Domain has no dependency on other layers.
- Application depends on Domain.
- Infrastructure depends on Application and Domain.
- API references Application and Infrastructure.

Business logic must not be placed in API controllers or Infrastructure.

## 5. CQRS

The application separates write and read operations.

### Commands
- Change application state.
- Use Entity Framework Core.
- Apply business rules through the Domain model.
- Validate tenant ownership and permissions.

### Queries
- Retrieve data without changing application state.
- Use Dapper for read operations.
- Return DTOs or read models.
- Explicitly enforce tenant filtering

## 6. Persistence and Database Configuration

### EF Core and PostgreSQL

The backend uses Entity Framework Core 11 with the Npgsql PostgreSQL provider for write operations.

#### Runtime DbContext Registration

`ECommerce.Infrastructure.Persistence.ECommerceDbContext` is registered in DI via `ECommerce.Infrastructure.DependencyInjection.AddInfrastructure(IServiceCollection, IConfiguration)`, called from `ECommerce.API/Program.cs`. The connection string is read from `ConnectionStrings:DefaultConnection`.

#### Design-Time DbContext Factory

`ECommerce.Infrastructure.Persistence.ECommerceDbContextFactory` implements `IDesignTimeDbContextFactory<ECommerceDbContext>` for EF Core CLI tooling (migrations). It loads `ConnectionStrings:DefaultConnection` from configuration without hardcoding credentials:

1. API `appsettings.json` (lowest precedence)
2. API project User Secrets (`UserSecretsId: 011aec30-158e-4e90-9e80-a33ade555847`)
3. Environment variables (highest precedence)

#### Configuration Precedence

Configuration providers are registered lowest-to-highest:

- `appsettings.json` — development defaults, safe to commit
- User Secrets — local developer overrides, never committed
- Environment variables — production overrides

#### Secure Connection String Configuration

Never commit connection strings containing credentials:

1. Add a non-sensitive placeholder in `appsettings.json` for local development (no credentials).
2. Store actual credentials in the API project's User Secrets:
   ```
   dotnet user-secrets set ConnectionStrings:DefaultConnection "Host=...;Username=...;Password=..."
   ```
3. Override via `DefaultConnection` environment variable in production.

### Multi-Tenancy and Data Isolation

Shared Database + Shared Schema is used. Each store is a `Tenant`. Tenant-specific entities carry `TenantId`. EF Core global query filters restrict reads to the current tenant. `SaveChanges()` overrides validate tenant ownership for writes. Permission is platform-level (not tenant-owned).