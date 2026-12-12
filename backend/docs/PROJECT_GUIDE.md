# Backend Project Guide

## 1. General Development Rules

- Implement one feature at a time.
- Follow the agreed architecture and technology decisions.
- Preserve existing project structure unless a change is justified.
- Avoid unnecessary complexity and premature abstractions.
- Keep code readable, maintainable, and testable.
- Do not modify frontend files during backend development.

## 2. Architecture Rules

- Follow Clean Architecture dependency rules.
- Keep business logic in the Domain layer.
- Keep use cases and application orchestration in Application.
- Keep database and external integrations in Infrastructure.
- Keep API endpoints thin.
- Use Pragmatic DDD; introduce patterns only when they provide real value.
- Use CQRS to separate commands and queries.

## 3. Data Access Rules

### Write Operations
- Use Entity Framework Core.
- Apply domain rules before persisting changes.
- Use database transactions when required.
- Use migrations for database schema changes.

### Read Operations
- Use Dapper.
- Prefer focused SQL queries and DTO projections.
- Avoid loading unnecessary data.
- Explicitly filter tenant-specific data by TenantId.

## 4. Multi-Tenancy and Security

The application uses Shared Database + Shared Schema.

Mandatory rules:

- Every tenant-specific entity must be associated with TenantId.
- Never trust an unvalidated TenantId from the client.
- Resolve the active tenant through a trusted application context.
- Apply EF Core Global Query Filters where appropriate.
- Validate tenant ownership for create, update, and delete operations.
- Include TenantId in every tenant-specific Dapper query.
- Ensure tenant-scoped unique constraints.
- Prevent cross-tenant access and IDOR vulnerabilities.
- Add tests for tenant isolation.

## 5. Coding Standards

- Follow SOLID principles pragmatically.
- Use asynchronous APIs for I/O operations.
- Pass CancellationToken through asynchronous operations.
- Prefer dependency injection.
- Avoid unnecessary static state.
- Use meaningful names.
- Keep methods and classes focused.
- Handle errors consistently.
- Never commit secrets or credentials.

## 6. Testing Rules

- Write unit tests for important domain and application behavior.
- Write integration tests for API and persistence behavior.
- Test validation and authorization.
- Test tenant isolation.
- Run relevant tests after changes.

## 7. Documentation Rules

After implementing a significant feature, update:

- docs/TODO.md
- docs/DEVELOPMENT_LOG.md
- docs/PROJECT_GUIDE.md when development guidance changes
- docs/ARCHITECTURE.md when architecture changes
- docs/API_ENDPOINTS.md when endpoints are added or modified

Documentation must accurately distinguish implemented features from planned work.

## 8. Git and Workflow

- Work on the appropriate backend feature branch.
- Keep commits focused and descriptive.
- Do not switch or modify the frontend worktree.
- Review changes before committing.
- Do not commit local configuration files or secrets.

## 9. Startup Configuration

### Program.cs

`ECommerce.API/Program.cs` is the application entry point. It uses top-level statements and keeps the API thin:

1. `WebApplication.CreateBuilder(args)` builds the host.
2. `builder.Services.AddApplication()` registers application-layer services.
3. `builder.Services.AddInfrastructure()` registers infrastructure-layer services.
4. `builder.Services.AddOpenApi()` registers the OpenAPI document service.
5. `app.MapOpenApi()` maps the `/openapi/v1.json` endpoint only in the Development environment.
6. `app.UseHttpsRedirection()` enforces HTTPS.
7. `app.Run()` starts the host.

The template WeatherForecast endpoint was removed. No business endpoints, authentication, or database configuration exist yet.

### Dependency Injection

DI registration is organized by layer using extension methods:

- `ECommerce.Application.DependencyInjection.AddApplication(IServiceCollection)` — application-layer services (CQRS handlers, validators, etc.) are registered here as features are added.
- `ECommerce.Infrastructure.DependencyInjection.AddInfrastructure(IServiceCollection)` — infrastructure-layer services (EF Core DbContext, Dapper repositories, external integrations) are registered here as features are added.

Both extensions are intentionally minimal in this foundation step because no persistence or business services exist yet. They establish where registrations will live as the codebase grows, without premature abstractions.

### Layer Responsibilities

- Domain: entities, value objects, business rules. No dependencies on other layers.
- Application: commands, queries, handlers, DTOs, abstractions. Depends on Domain.
- Infrastructure: persistence and external integrations. Implements Application abstractions. Depends on Application and Domain.
- API: HTTP endpoints, middleware, DI composition, API configuration. Thin; delegates business operations to Application. References Application and Infrastructure.

### Conventions

- .NET 11, nullable reference types enabled, implicit usings enabled.
- One feature at a time; avoid unnecessary complexity and premature abstractions.
- Do not modify frontend files during backend development.