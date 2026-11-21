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
- `ECommerce.Infrastructure.DependencyInjection.AddInfrastructure(IServiceCollection, IConfiguration)` — infrastructure-layer services (EF Core DbContext, tenant context, Dapper repositories, external integrations) are registered here. Requires `IConfiguration` to read the `DefaultConnection` connection string for PostgreSQL.

### Infrastructure: Persistence

#### DbContext

`ECommerce.Infrastructure.Persistence.ECommerceDbContext` is the application DbContext, located at `src/ECommerce.Infrastructure/Persistence/ECommerceDbContext.cs`. It exposes `DbSet<Tenant>`, `DbSet<User>`, `DbSet<Membership>`, `DbSet<Role>`, and `DbSet<Permission>`.

The constructor accepts `DbContextOptions<ECommerceDbContext>` and `ITenantContext`. The tenant context is used for global query filters and write-side tenant validation.

#### Entity Configurations

Fluent API mappings are in `src/ECommerce.Infrastructure/Persistence/Configurations/`:

- `TenantConfiguration` — Tenants table, PK on Id, unique index on Name
- `UserConfiguration` — Users table, PK on Id, unique index on Email, Email mapped via value converter
- `MembershipConfiguration` — Memberships table, PK on Id, FKs to Users and Tenants, unique index on (UserId, TenantId), index on TenantId
- `RoleConfiguration` — Roles table, PK on Id, FK to Tenants, unique index on (TenantId, Name), index on TenantId
- `PermissionConfiguration` — Permissions table, PK on Code (platform-level, not tenant-owned)

Join tables: `MembershipRole` (many-to-many between Membership and Role), `RolePermission` (many-to-many between Role and Permission).

#### Tenant Context and Resolution

`ITenantContext` (`src/ECommerce.Infrastructure/Tenancy/ITenantContext.cs`) defines the contract: `Guid? TenantId` and `bool HasTenant`. `TenantContext` is the concrete implementation, registered as scoped in DI.

The tenant context must be set before any tenant-scoped read or write operation. API middleware or application services should resolve the tenant from the request (e.g., header, subdomain, JWT claim) and call `tenantContext.SetTenant(tenantId)`.

#### Global Query Filters

Tenant-specific entities (Tenant, Membership, Role) have EF Core global query filters that restrict results to the current tenant's `TenantId`. When no tenant context is set (`HasTenant == false`), these queries return no data — secure by default.

Permission is intentionally unfiltered (platform-level, shared across tenants). User is not directly filtered (users are shared across tenants via Membership).

#### Write-Side Tenant Validation

`SaveChanges()` and `SaveChangesAsync()` are overridden to validate tenant ownership on writes:

- **Membership**: requires tenant context; `TenantId` must match context; `TenantId` cannot be changed after creation (immutable)
- **Role**: requires tenant context; `TenantId` must match context
- **Tenant**: allowed without context (bootstrap); if context is set, `Id` must match
- **User** and **Permission**: no tenant validation (shared/platform-level)

Global query filters alone are NOT sufficient for write security; the `SaveChanges` override provides defense-in-depth.

#### PostgreSQL Configuration

The connection string is read from configuration key `ConnectionStrings:DefaultConnection`. It must be provided via `appsettings.json`, environment variables, or user secrets. Credentials are never hardcoded.

#### Migrations

The initial migration (`InitialCreate`) is in `src/ECommerce.Infrastructure/Persistence/Migrations/`.

To add a new migration:
```
dotnet ef migrations add <Name> --project src/ECommerce.Infrastructure --startup-project src/ECommerce.Infrastructure
```

To apply migrations to a database:
```
dotnet ef database update --project src/ECommerce.Infrastructure --startup-project src/ECommerce.Infrastructure
```

A design-time factory (`ECommerceDbContextFactory`) is provided for EF Core tools. It loads `ConnectionStrings:DefaultConnection` from the API project's configuration: `appsettings.json`, the API project's User Secrets (`UserSecretsId: 011aec30-158e-4e90-9e80-a33ade555847`), and environment variables. The factory throws a clear error if the connection string is missing and never logs or exposes its value.

### Layer Responsibilities

- Domain: entities, value objects, business rules. No dependencies on other layers.
- Application: commands, queries, handlers, DTOs, abstractions. Depends on Domain.
- Infrastructure: persistence and external integrations. Implements Application abstractions. Depends on Application and Domain.
- API: HTTP endpoints, middleware, DI composition, API configuration. Thin; delegates business operations to Application. References Application and Infrastructure.

### Conventions

- .NET 11, nullable reference types enabled, implicit usings enabled.
- One feature at a time; avoid unnecessary complexity and premature abstractions.
- Do not modify frontend files during backend development.

## 10. Domain Model

The multi-tenant core domain model lives in `ECommerce.Domain` and contains no external dependencies. Business logic is enforced inside the domain entities through methods, not unrestricted setters or mutable collections.

### Entities

- **Tenant** (`ECommerce.Domain.Tenants.Tenant`) — a store/tenant with Id, Name, Status (Active/Inactive), CreatedAt, and UpdatedAt. Created via `Tenant.Create(id, name)`, which validates a non-empty Id and required name. Supports `Activate`, `Deactivate`, and `Rename`.
- **User** (`ECommerce.Domain.Users.User`) — a user account with Id, Email, Name, Status, CreatedAt, and UpdatedAt. Created via `User.Create(id, email, name)`, which validates the Id and normalizes/validates the email through the `Email` value object. Supports `Activate`, `Deactivate`, `ChangeEmail`, and `ChangeName`. No password or authentication data is stored.
- **Role** (`ECommerce.Domain.Roles.Role`) — a tenant-scoped role with Id, TenantId, Name, Description, and a read-only Permissions collection. Created via `Role.Create(id, tenantId, name, description?)`. Supports `AddPermission`, `RemovePermission`, and `UpdateDetails`. Prevents duplicate permission assignments.
- **Membership** (`ECommerce.Domain.Memberships.Membership`) — connects exactly one User to exactly one Tenant with Id, UserId, TenantId, Status, and a read-only Roles collection. Created via `Membership.Create(user, tenant)`, which requires both user and tenant to be active. Supports `Activate`, `Deactivate`, `AddRole(user, tenant, role)`, and `RemoveRole(role)`. `AddRole` enforces: active membership/user/tenant, the role belongs to the same tenant (cross-tenant assignment is rejected), and no duplicate roles.

### Value Objects

- **Email** (`ECommerce.Domain.Users.Email`) — immutable, normalized (trimmed, lowercased) email with format validation. Created via `Email.From(value)`.
- **Permission** (`ECommerce.Domain.Permissions.Permission`) — reusable permission definition identified by a stable unique Code. Value equality is by Code. Permissions are not tenant-owned and are shared across tenants.

### Enums

- `TenantStatus`, `UserStatus`, `MembershipStatus` — each with `Active` and `Inactive`.

### Key Invariants

- A user may belong to multiple tenants (independent Membership entities).
- A membership connects exactly one user to exactly one tenant.
- Roles never cross tenant boundaries (`role.TenantId` must equal `membership.TenantId`).
- A membership only receives roles from its own tenant.
- Inactive users, tenants, or memberships cannot be used to create memberships or assign roles.
- Duplicate relationships (e.g. duplicate membership for the same user/tenant, duplicate role on a membership, duplicate permission on a role) are rejected.
- Invalid state transitions (e.g. activating an already-active entity) throw `DomainException`.

### Extending the Domain

- Add new entities/value objects under `ECommerce.Domain/<Feature>` folders.
- Keep constructors private and expose static factory methods that validate inputs.
- Expose collections as `IReadOnlyCollection<T>`; mutate through domain methods only.
- Throw `ECommerce.Domain.Common.DomainException` for business-rule violations.
- Do not add persistence (EF Core/Dapper), API, or authentication concerns to the Domain layer.
