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
- Read Operations: EF Core read models (`AsNoTracking()`) — Dapper deferred to Milestone 4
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
- Return `Result<T>` with success value or `Error`.

### Queries
- Retrieve data without changing application state.
- Use EF Core read models with `AsNoTracking()` and `IgnoreQueryFilters()`.
- Return DTOs or read models.
- Explicitly enforce tenant filtering via `ITenantContext`.

### CQRS Infrastructure (`ECommerce.Application.Common`)
- `Result<T>` / `Result` — discriminated union for success/failure with `Error`
- `Error` — structured error with Code, Message, optional metadata
- `ICommand` / `ICommand<TResult>` — command markers
- `IQuery<TResult>` — query marker
- `ICommandHandler` / `ICommandHandler<TResult>` — command handler interfaces
- `IQueryHandler<TQuery, TResult>` — query handler interface
- `CommandDispatcher` / `QueryDispatcher` — lightweight dispatchers using `IServiceProvider` (no MediatR)

### Handler Organization
- **Handler Interfaces** in `ECommerce.Application.Handlers.{Module}` — defines contracts
- **Handler Implementations** in `ECommerce.Infrastructure.Handlers.{Module}` — EF Core implementation
- **Dependency Injection**: Dispatchers registered in Application layer; handler implementations registered in Infrastructure layer (separation of concerns)

### Error Handling
- Handlers return `Result<T>` / `Result`
- API endpoints map `Error` to RFC 9457 `ProblemDetails` via `ResultExtensions.ToProblemDetails()`
- Error codes: `ValidationError` (400), `NotFound` (404), `Conflict` (409), `Unauthorized` (401), `Forbidden` (403), others (500)

## 6. Authentication and Tenant Resolution

### Authentication

JWT Bearer authentication is configured via `Authentication:Jwt` section (Issuer, Audience, Key). Token validation parameters (issuer signing key, issuer, audience, lifetime) are **mandatory** — the application fails to start if Issuer, Audience, or Key is missing or empty. `ValidateIssuerSigningKey = true`, `ValidateIssuer = true`, `ValidateAudience = true`, and `ValidateLifetime = true` are always enabled. In tests, a `TestAuthHandler` replaces JWT Bearer for simplified authentication via `X-Test-User-Id` header.

### CurrentUser

`CurrentUser` (`ECommerce.Infrastructure.Services.CurrentUser.CurrentUser`) resolves the authenticated user's identity from validated claims:

- `UserId` is resolved only from the `NameIdentifier` or `sub` claim, and must be a valid `Guid`.
- `Email` is resolved separately from the `Email` claim and is never used as the user's unique identity.
- `IsAuthenticated` requires both `HttpContext.User.Identity.IsAuthenticated == true` AND a valid `UserId`.
- A principal with an authenticated identity but missing or malformed Guid user identifier is not treated as a valid application user.

### Tenant Resolution

`TenantResolutionMiddleware` runs between `UseAuthentication` and `UseAuthorization` in the middleware pipeline. It resolves the active tenant from:

1. JWT `tenant` claim (trusted source) — used when user is authenticated
2. `X-Tenant-Id` header (untrusted input) — fallback, validated below

If **both** sources are present and specify different tenant IDs, the request is rejected with 403 Forbidden.

The middleware validates in order:
- User is authenticated (401 if not)
- User exists in the database (401 if not)
- `User.Status == UserStatus.Active` (403 if inactive)
- Tenant exists (404 if not)
- `Tenant.Status == TenantStatus.Active` (403 if inactive)
- User has an active membership in the requested tenant (403 if not)
- `Membership.Status == MembershipStatus.Active` (403 if inactive)
- Membership belongs to the authenticated `UserId` and requested `TenantId` (403 if not)

On success, `ITenantContext.TenantId` is set for downstream authorization. On failure, an appropriate JSON error response is returned and the pipeline short-circuits. `ITenantContext` is cleared at the start of every request so failed validation never leaves a previously assigned tenant context.

### RequireTenant Authorization Policy

`RequireTenant` (`ECommerce.API.Authorization.RequireTenantRequirement`) is a reusable authorization policy that requires `ITenantContext.HasTenant == true`. It is registered as `"RequireTenant"` in authorization options and applied to tenant-scoped endpoints (e.g., `/api/test/tenant-scoped`). Endpoints without this policy do not require tenant context.

### Permission-Based Authorization

The application implements dynamic permission-based authorization:

- **IPermissionService** (`ECommerce.Application.Authorization.IPermissionService`): Application-layer abstraction for permission checks. Provides `HasPermissionAsync(string permissionCode)` and `GetPermissionsForCurrentUserAsync()`.

- **PermissionService** (`ECommerce.Infrastructure.Authorization.PermissionService`): Infrastructure implementation. Queries the database using explicit join tables (`MembershipRole`, `RolePermission`) — not navigation properties — to verify: active membership in current tenant, active role in same tenant, role has the requested permission via `RolePermission` join. Global query filters and tenant context are automatically applied.

- **PermissionRequirement** (`ECommerce.Application.Authorization.PermissionRequirement`): `IAuthorizationRequirement` wrapping a permission code string.

- **PermissionRequirementHandler** (`ECommerce.Application.Authorization.PermissionRequirementHandler`): `AuthorizationHandler<PermissionRequirement>` that delegates to `IPermissionService.HasPermissionAsync`.

- **PermissionPolicyProvider** (`ECommerce.API.Authorization.PermissionPolicyProvider`): Implements `IAuthorizationPolicyProvider`. When `AuthorizeAsync` is called with a policy name (the permission code), it queries the database to check if the permission exists. If it exists, returns a policy requiring authentication and the `PermissionRequirement`. If not, returns a failing policy (requires non-existent claim). This enables dynamic policies like `AuthorizeAsync(user, "products.read")` without pre-registering policies.

- **Domain Join Entities**: `MembershipRole` (many-to-many Membership↔Role) and `RolePermission` (many-to-many Role↔Permission) are explicit entities with tenant-scoped FKs, global query filters, and write validation in `ECommerceDbContext`. Navigation properties `Role.Permissions` and `Membership.Roles` are ignored in EF configuration to prevent lazy-loading and enforce explicit joins.

- **Endpoint Usage**: Call `IAuthorizationService.AuthorizeAsync(HttpContext.User, permissionCode)` in endpoints to check permissions dynamically. The policy name is the permission code.

## 7. Persistence and Database Configuration

### EF Core and Database Providers

The backend uses Entity Framework Core 11 for write operations. Two database providers are supported:

- **PostgreSQL** (Npgsql) — production database, used when `ConnectionStrings:DefaultConnection` is a PostgreSQL connection string
- **SQLite** — used for testing when the connection string starts with `DataSource=`

Provider selection is automatic based on the connection string format in `ECommerce.Infrastructure.DependencyInjection.AddInfrastructure`.

### Runtime DbContext Registration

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

## 8. Milestone 3: First CQRS Business Use Case — Tenant-Scoped Role Management

### Scope
- Create Role
- Get Role by ID
- Get Roles (paginated)
- Update Role Details
- Assign Permission to Role
- Remove Permission from Role
- Delete Role — deferred

### API Endpoints

| Endpoint | Method | Permission | Description |
|----------|--------|------------|-------------|
| `/api/roles` | POST | `roles.create` | Create role with permissions |
| `/api/roles/{roleId}` | GET | `roles.read` | Get role by ID with permissions |
| `/api/roles` | GET | `roles.read` | Paginated list of tenant roles |
| `/api/roles/{roleId}` | PUT | `roles.update` | Update role name/description |
| `/api/roles/{roleId}/permissions` | POST | `roles.assign-permission` | Assign permission to role |
| `/api/roles/{roleId}/permissions/{permissionCode}` | DELETE | `roles.assign-permission` | Remove permission from role |

### Implementation Files

#### Application Layer
- `ECommerce.Application.Common` — CQRS infrastructure (Result, Error, ICommand, IQuery, Dispatchers)
- `ECommerce.Application.DTOs.RoleDto` — read model
- `ECommerce.Application.Commands.Roles` — 4 command records
- `ECommerce.Application.Queries.Roles` — 2 query records
- `ECommerce.Application.Handlers.Roles.RoleHandlerInterfaces` — 6 handler interfaces

#### Infrastructure Layer
- `ECommerce.Infrastructure.Handlers.Roles` — 6 handler implementations using EF Core

#### API Layer
- `ECommerce.API.Program.cs` — `/api/roles` endpoint group with authorization

### Testing
- **Unit Tests**: 13 tests in `tests/ECommerce.UnitTests/Handlers/Roles/RoleHandlerTests.cs` (SQLite file-based, FK enabled)
- **Integration Tests**: All 27 existing tests pass, covering auth, tenant isolation, and permission flows