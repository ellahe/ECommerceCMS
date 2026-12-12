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