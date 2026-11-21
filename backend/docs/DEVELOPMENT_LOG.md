# Backend Development Log

## 2026-11-20 - Backend Foundation

### Repository Setup
- Established a separate backend Git worktree.
- Separated backend development from frontend development.
- Created the backend documentation directory.

### Architecture Decisions
The following decisions were agreed upon:

- Clean Architecture
- Pragmatic Domain-Driven Design (DDD)
- CQRS
- Entity Framework Core for write operations
- Dapper for read operations
- PostgreSQL
- Shared Database + Shared Schema for Multi-Tenancy
- ASP.NET Core 11
- xUnit for testing

### Current Project Structure

- ECommerce.API
- ECommerce.Application
- ECommerce.Domain
- ECommerce.Infrastructure
- ECommerce.UnitTests
- ECommerce.IntegrationTests

### Current Implementation Status

The initial solution structure and project references exist.

The following have not yet been implemented:

- PostgreSQL integration
- EF Core configuration
- Dapper infrastructure
- Tenant resolution and isolation
- Authentication and authorization
- Business modules
- Business API endpoints

## 2026-11-20 - Backend Foundation (continued)

### API Startup Configuration
- Reviewed API startup configuration in ECommerce.API.
- Removed the template-only WeatherForecast endpoint and record from Program.cs.
- Established a clean, minimal Program.cs using top-level statements.
- Configured OpenAPI for development: `AddOpenApi()` registers the OpenAPI document service and `MapOpenApi()` maps the `/openapi/v1.json` endpoint only when `ASPNETCORE_ENVIRONMENT` is Development.
- Configured dependency injection with organized, extensible extension methods:
  - `ECommerce.Application.DependencyInjection.AddApplication(IServiceCollection)`
  - `ECommerce.Infrastructure.DependencyInjection.AddInfrastructure(IServiceCollection)`
- API remains thin and delegates to Application and Infrastructure; layer responsibilities remain separate.
- No database persistence, EF Core, Dapper, PostgreSQL, authentication, or business endpoints were added.

### Verification
- `dotnet restore`, `dotnet build`, and `dotnet test` all succeed.
- Added `ApiFoundationTests` in ECommerce.IntegrationTests using WebApplicationFactory to verify the API host builds and the OpenAPI endpoint returns success.

## 2026-11-20 - Multi-Tenant Core Domain Model

### Implemented
Added the foundational multi-tenant domain model to ECommerce.Domain:

- **Tenant** (`ECommerce.Domain.Tenants.Tenant`): represents a store/tenant with Id, Name, Status (Active/Inactive), CreatedAt/UpdatedAt. Supports Activate/Deactivate/Rename. Validates required name and non-empty Id.
- **User** (`ECommerce.Domain.Users.User`): represents a user account with Id, Email (value object), Name, Status. Email is validated and normalized (trimmed, lowercased). Supports Activate/Deactivate/ChangeEmail/ChangeName. No password storage.
- **Email** (`ECommerce.Domain.Users.Email`): immutable value object holding a normalized email address with format validation.
- **Role** (`ECommerce.Domain.Roles.Role`): tenant-scoped role with Id, TenantId, Name, Description, and a read-only Permissions collection. Supports AddPermission/RemovePermission/UpdateDetails. Prevents duplicate permission assignments.
- **Permission** (`ECommerce.Domain.Permissions.Permission`): reusable permission definition identified by a stable unique Code (value equality by Code). Not tenant-owned.
- **Membership** (`ECommerce.Domain.Memberships.Membership`): connects one User to one Tenant with Id, UserId, TenantId, Status, and a read-only Roles collection. Supports Activate/Deactivate/AddRole/RemoveRole. `Membership.Create` requires an active user and active tenant. `AddRole` enforces: active membership/user/tenant, role belongs to the same tenant (cross-tenant assignment rejected), no duplicate roles. `Membership.EnsureUnique` prevents duplicate (user, tenant) memberships.

### Domain Rules Enforced
- Users may belong to multiple tenants (independent Membership entities).
- A membership connects exactly one user to exactly one tenant.
- Roles never cross tenant boundaries (role.TenantId must equal membership.TenantId).
- A membership only receives roles from its own tenant.
- Inactive users, tenants, or memberships cannot be used to create memberships or assign roles.
- Duplicate relationships and invalid state transitions are rejected with DomainException.

### Verification
- Added 44 xUnit tests in ECommerce.UnitTests covering valid/invalid creation, email normalization/validation, multi-tenant memberships, duplicate prevention, cross-tenant role rejection, and inactive-state guards.
- `dotnet build` and `dotnet test` pass (44 unit tests, 2 integration tests).

## 2026-11-21 - EF Core and PostgreSQL Infrastructure

### Implemented
Added EF Core 11 with Npgsql PostgreSQL provider to ECommerce.Infrastructure:

- **Packages**: `Microsoft.EntityFrameworkCore` 11.0.0, `Microsoft.EntityFrameworkCore.Design` 11.0.0, `Npgsql.EntityFrameworkCore.PostgreSQL` 11.0.0
- **ECommerceDbContext** (`ECommerce.Infrastructure.Persistence.ECommerceDbContext`): DbContext with DbSets for Tenant, User, Membership, Role, Permission. Accepts `ITenantContext` via constructor for tenant-aware operations.
- **ITenantContext** (`ECommerce.Infrastructure.Tenancy.ITenantContext`): Abstraction providing `TenantId` and `HasTenant` for the current tenant.
- **TenantContext** (`ECommerce.Infrastructure.Tenancy.TenantContext`): Concrete implementation of `ITenantContext` with `SetTenant`/`ClearTenant` methods.
- **Entity configurations** (Fluent API in `Persistence/Configurations/`):
  - `TenantConfiguration`: Tenants table, unique Name index, PK on Id
  - `UserConfiguration`: Users table, unique Email index, Email mapped via value converter
  - `MembershipConfiguration`: Memberships table, FKs to Users and Tenants, unique (UserId, TenantId) index
  - `RoleConfiguration`: Roles table, FK to Tenants, unique (TenantId, Name) index
  - `PermissionConfiguration`: Permissions table, PK on Code (platform-level, not tenant-owned)
- **Join tables**: `MembershipRole` (Membership↔Role many-to-many), `RolePermission` (Role↔Permission many-to-many)
- **Migration**: `InitialCreate` created via `dotnet ef migrations add`

### Multi-Tenancy and Data Isolation
- **Global query filters**: Applied to Tenant, Membership, and Role entities. When no tenant context is set, these return no data (secure-by-default). Permission is intentionally unfiltered (platform-level).
- **Write-side validation** (`SaveChanges`/`SaveChangesAsync` override): Validates that Membership and Role writes have a matching tenant context; rejects writes where the entity's TenantId doesn't match the context. Tenant creation is allowed without context (bootstrap operation).
- Users and Permissions are not tenant-filtered (shared across tenants/platform-level).

### Verification
- `dotnet build` succeeds with 0 warnings, 0 errors.
- `dotnet test` passes: 66 unit tests (44 existing domain tests + 22 new infrastructure tests), 1 integration test.
- SQLite in-memory used for relational testing (no production PostgreSQL required).
- Migration generation verified; database application requires a live PostgreSQL instance.

## 2026-11-21 - Design-Time DbContext Factory Configuration Fix

### Problem
`ECommerceDbContextFactory` contained a hardcoded PostgreSQL connection string with credentials:
`Host=localhost;Database=ecommerce;Username=postgres;Password=postgres`

### Fix
Removed the hardcoded connection string and credentials. The factory now:
- Loads `ConnectionStrings:DefaultConnection` from the API project's configuration (appsettings.json, User Secrets, and environment variables)
- Uses the API project's `UserSecretsId` (`011aec30-158e-4e90-9e80-a33ade555847`) to load User Secrets
- Supports environment-variable configuration override via `AddEnvironmentVariables()`
- Throws a clear, actionable `InvalidOperationException` if the connection string is missing
- Never logs or exposes the connection string value

### Files Changed
- `backend/src/ECommerce.Infrastructure/Persistence/ECommerceDbContextFactory.cs` — rewritten to load configuration dynamically; no hardcoded connection string
- `backend/src/ECommerce.Infrastructure/ECommerce.Infrastructure.csproj` — added `Microsoft.Extensions.Configuration`, `Microsoft.Extensions.Configuration.Json`, `Microsoft.Extensions.Configuration.EnvironmentVariables`, `Microsoft.Extensions.Configuration.UserSecrets` packages

### Verification
- `dotnet build` succeeds with 0 errors.
- `dotnet test` passes: 66 unit tests, 1 integration test.

## 2026-11-21 - Remove Hardcoded Database Credentials

### Problem
`backend/src/ECommerce.API/appsettings.json` contained hardcoded PostgreSQL credentials (username and password) in the `ConnectionStrings:DefaultConnection` setting.

### Fix
Removed the hardcoded username and password from `appsettings.json`. The connection string now contains only non-sensitive values (Host, Port, Database). Actual credentials must be supplied through:

1. API project User Secrets (`dotnet user-secrets set ConnectionStrings:DefaultConnection "..."`)
2. Environment variables (`DefaultConnection` environment variable)

Configuration precedence remains: `appsettings.json` (lowest) → User Secrets → Environment Variables (highest). The `ECommerceDbContextFactory` is unchanged and continues to load configuration from all providers without exposing any values.

### Files Changed
- `backend/src/ECommerce.API/appsettings.json` — removed hardcoded username and password from `DefaultConnection`; kept non-sensitive placeholder (Host, Port, Database)

### Verification
- `dotnet build` succeeds with 0 warnings, 0 errors.
- `dotnet test` passes: 66 unit tests, 1 integration test.

## 2026-11-21 - Prevent Membership TenantId Changes

### Problem
`ValidateTenantWrites()` in `ECommerceDbContext` validated that a Membership's TenantId matched the current tenant context on Modified state, but allowed changing TenantId from Tenant A to Tenant B when the context was set to Tenant B. This could allow cross-tenant membership reassignment.

### Fix
Added defense-in-depth validation in `ValidateTenantWrites()` (`ECommerceDbContext.cs`) that compares `OriginalValues` vs `CurrentValues` for the `TenantId` property on Membership entities in `Modified` state. Any change to TenantId after creation is rejected with `InvalidOperationException("Membership tenant ID cannot be changed after creation.")`, regardless of the current tenant context. This applies to both `SaveChanges()` and `SaveChangesAsync()`.

The domain entity `Membership` already exposes `TenantId` as getter-only, but the infrastructure-level validation provides defense-in-depth against bypass via EF Core change tracker or future setter additions.

### Files Changed
- `backend/src/ECommerce.Infrastructure/Persistence/ECommerceDbContext.cs` — added TenantId immutability check in `ValidateTenantWrites()`
- `backend/tests/ECommerce.UnitTests/Persistence/TenantIsolationTests.cs` — added 4 tests covering TenantId change rejection (sync + async) and ordinary status updates (sync + async)

### Verification
- `dotnet build` succeeds with 0 warnings, 0 errors.
- `dotnet test` passes: 70 unit tests (66 existing + 4 new), 1 integration test.

---

For every significant implementation:

- Record the date.
- Describe the implemented feature.
- List important architectural or technical decisions.
- Record tests and their results.
- Mention known limitations and remaining tasks.

Only record work that has actually been completed.