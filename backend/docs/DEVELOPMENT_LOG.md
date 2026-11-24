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

## 2026-11-22 - Authentication, Tenant Resolution, and Integration Tests

### Implemented

Added authentication, tenant resolution middleware, and full integration test coverage:

- **Authentication** (`ECommerce.API/Program.cs`): JWT Bearer authentication configured via `Authentication:Jwt` section (Issuer, Audience, Key). Token validation parameters are conditionally enabled based on configuration presence.
- **Tenant Resolution Middleware** (`ECommerce.API/Middleware/TenantResolutionMiddleware.cs`): Resolves tenant from JWT `tenant` claim (trusted) or `X-Tenant-Id` header (untrusted). Validates tenant existence, active status, and user membership via `ECommerceDbContext` with `IgnoreQueryFilters()`. Returns 401/403/404 JSON errors for invalid tenants. Sets `ITenantContext` for downstream authorization.
- **CurrentUser service** (`ECommerce.Infrastructure.Services.CurrentUser.CurrentUser`): Reads user claims from `HttpContext.User` via `IHttpContextAccessor`. Resolves `UserId` from `NameIdentifier` or `sub` claim, `Email` from `Email` claim, and `Permissions` from `Role` or `permission` claims.
- **Pipeline order**: `UseAuthentication` → `UseMiddleware<TenantResolutionMiddleware>` → `UseAuthorization`, ensuring tenant context is established before authorization.
- **Protected endpoint**: `/api/test/identity` returns authenticated user identity and tenant context, protected by `[Authorize]`.

### Infrastructure Changes

- **`AddInfrastructure`**: Conditionally uses SQLite (`UseSqlite`) when connection string starts with `DataSource=`, otherwise Npgsql (`UseNpgsql`). Removed `UseInternalServiceProvider(sp)` which caused EF internal service provider conflicts.
- **`ECommerce.Infrastructure.csproj`**: Added `Microsoft.EntityFrameworkCore.Sqlite` 11.0.0 package for test database support.

### Integration Tests

- **`AuthTestFactory`** (`ECommerce.IntegrationTests/Auth/TenantAuthorizationTests.cs`): `WebApplicationFactory<Program>` override that configures test authentication (`TestAuthScheme`/`TestAuthHandler`), SQLite database via environment variable override, and seeds tenants/users/memberships.
- **`TenantAuthorizationTests`**: 7 integration tests covering:
  - Unauthenticated request → 401
  - Authenticated without tenant → 200 (no tenant context)
  - Authenticated with valid membership → 200 (with tenant context)
  - Cross-tenant access attempt → 403
  - Non-existent tenant → 404
  - Unauthenticated with tenant header → 401

### Verification

- `dotnet build ECommerce.slnx -nologo` succeeds with 0 errors.
- `dotnet test ECommerce.slnx --nologo` passes: **95 tests total** (88 unit tests, 7 integration tests), 0 failures.
- SQLite file-based database used for integration tests (shared connection between seed and runtime contexts).

## 2026-11-22 - Security Hardening: Authentication and Tenant Resolution

### Security Fixes

**1. Mandatory JWT validation** (`ECommerce.API/Program.cs`)
- JWT signing key, issuer, and audience are now **required** at application startup.
- Missing key/issuer/audience throws `InvalidOperationException` with a clear configuration error message — the application refuses to start without them.
- `ValidateIssuerSigningKey = true`, `ValidateIssuer = true`, `ValidateAudience = true`, `ValidateLifetime = true` are all mandatory.
- No fallback keys or hardcoded secrets. Secrets must be configured via User Secrets or environment variables.

**2. User status validation during tenant resolution** (`ECommerce.API/Middleware/TenantResolutionMiddleware.cs`)
- Before accepting a membership, the middleware now verifies:
  - The authenticated user exists in the database.
  - `User.Status == UserStatus.Active` — inactive users are rejected (403).
  - `Membership.Status == MembershipStatus.Active` — inactive memberships are rejected (403).
  - `Tenant.Status == TenantStatus.Active` — inactive tenants are rejected (403).
  - Membership belongs to the authenticated UserId and requested TenantId.
- User lookup does not use `IgnoreQueryFilters` (User has no global query filter).

**3. RequireTenant authorization policy** (`ECommerce.API/Authorization/RequireTenantRequirement.cs`, `ECommerce.API/Program.cs`)
- New `RequireTenantRequirement` / `TenantRequirementHandler` checks `ITenantContext.HasTenant == true`.
- Registered as a scoped authorization handler (depends on scoped `ITenantContext`).
- Policy `"RequireTenant"` added to authorization options.
- Applied to `/api/test/tenant-scoped` endpoint.
- Public endpoint `/api/test/identity` remains accessible without tenant context.
- Platform-level endpoints are not forced to require tenant context unless explicitly decorated.

**4. CurrentUser.IsAuthenticated consistency** (`ECommerce.Infrastructure/Services/CurrentUser/CurrentUser.cs`)
- `IsAuthenticated` now requires both `HttpContext.User.Identity.IsAuthenticated == true` AND `UserId.HasValue`.
- A principal with an authenticated identity but missing/malformed Guid user identifier is not treated as a valid application user.

**5. Tenant claim/header conflict policy** (`ECommerce.API/Middleware/TenantResolutionMiddleware.cs`)
- When both JWT `tenant` claim and `X-Tenant-Id` header are present but specify different tenants, the request is rejected with 403 Forbidden.
- Tenant claim no longer silently takes precedence over header.
- Membership validation applies regardless of tenant selection source.

### Files Changed
- `backend/src/ECommerce.API/Program.cs` — mandatory JWT validation, RequireTenant policy registration, scoped handler, tenant-scoped endpoint
- `backend/src/ECommerce.API/Middleware/TenantResolutionMiddleware.cs` — User status check, claim/header conflict rejection
- `backend/src/ECommerce.API/Authorization/RequireTenantRequirement.cs` — NEW: RequireTenantRequirement + TenantRequirementHandler
- `backend/src/ECommerce.Infrastructure/Services/CurrentUser/CurrentUser.cs` — IsAuthenticated consistency fix
- `backend/tests/ECommerce.UnitTests/CurrentUser/CurrentUserTests.cs` — added authenticated-identity-without-user-id test
- `backend/tests/ECommerce.UnitTests/Tenancy/TenantResolutionMiddlewareTests.cs` — added inactive user, missing user, conflict, cross-tenant claim tests; replaced precedence test with conflict test
- `backend/tests/ECommerce.IntegrationTests/Auth/TenantAuthorizationTests.cs` — added JWT config, RequireTenant endpoint tests
- `backend/tests/ECommerce.IntegrationTests/Auth/JwtValidationTests.cs` — NEW: missing key/issuer/audience startup tests, invalid signature, expired token, valid token tests
- `backend/tests/ECommerce.IntegrationTests/ApiFoundationTests.cs` — added JWT env vars for factory startup

### Verification
- `dotnet build ECommerce.slnx -nologo` succeeds with 0 errors.
- `dotnet test ECommerce.slnx --nologo` passes: **108 tests total** (92 unit tests, 16 integration tests), 0 failures.

---

## 2026-11-23 - Build Warning Resolution

### Warning Analysis and Fixes

Investigated and resolved all build/restore warnings:

**1. NU1510 - Unnecessary PackageReference entries** (`ECommerce.Infrastructure.csproj`)
- **Cause**: Four `Microsoft.Extensions.Configuration*` packages were explicitly referenced but are automatically available through the `Microsoft.AspNetCore.App` FrameworkReference in ASP.NET Core 11.
- **Packages removed**:
  - `Microsoft.Extensions.Configuration` 11.0.0
  - `Microsoft.Extensions.Configuration.EnvironmentVariables` 11.0.0
  - `Microsoft.Extensions.Configuration.Json` 11.0.0
  - `Microsoft.Extensions.Configuration.UserSecrets` 11.0.0
- **Fix**: Removed the four redundant PackageReference entries. The code uses `IConfiguration`, `AddJsonFile()`, `AddEnvironmentVariables()`, `AddUserSecrets()` which are all provided by the shared framework.
- **Files changed**: `backend/src/ECommerce.Infrastructure/ECommerce.Infrastructure.csproj`

**2. CS8629 - Nullable value type may be null** (`PermissionService.cs`, lines 45 and 88)
- **Cause**: Accessing `.Value` on `Guid?` (`UserId` and `TenantId`) after null-checks that the compiler couldn't fully track across async methods.
- **Fix**: Used pattern matching (`is not { } variable`) to capture non-null values in the conditional, making the compiler aware the values are non-null in the following scope.
- **Files changed**: `backend/src/ECommerce.Infrastructure/Authorization/PermissionService.cs`

**3. NU1900 - NuGet vulnerability data service connectivity**
- **Warning**: "Error occurred while getting package vulnerability data: Unable to load the service index for source https://api.nuget.org/v3/index.json"
- **Root cause**: Network/environmental issue - the machine cannot reach the NuGet vulnerability data service (`https://api.nuget.org/v3-vulnerabilities/`). The configured package sources include `https://api.nuget.org/v3/index.json` (primary) and `https://mirror-nuget.runflare.com/v3/index.json` (mirror). The mirror serves vulnerability data from cache, but the primary source's vulnerability endpoint is unreachable (likely firewall/proxy/DNS).
- **Resolution**: This is an external environmental issue that cannot be fixed in the repository. The vulnerability audit still runs against the mirror's cached data. No code changes required.
- **Note**: Do NOT disable NuGet Audit, suppress NU1900, or add NoWarn - the warning correctly reflects a real environmental limitation.

### Verification

- `dotnet build ECommerce.slnx --nologo` succeeds with only environmental NU1900 warnings (4 projects × 2-3 occurrences each).
- `dotnet test ECommerce.slnx --nologo` passes: **132 tests total** (105 unit tests, 27 integration tests), 0 failures.
- All repository-level warnings (NU1510, CS8629) resolved.
- NU1900 remains as an environmental issue outside repository control.

---

## 2026-11-24 - Milestone 3: First CQRS Business Use Case (Tenant-Scoped Role Management)

### Overview
Implemented the first CQRS business use case — Tenant-Scoped Role Management — using the existing Clean Architecture, EF Core, and permission infrastructure. This milestone establishes the CQRS pattern for all future business modules.

### Architectural Decisions (Pre-approved)
- Custom lightweight dispatchers (no MediatR)
- Separate `ICommand` / `IQuery<T>` markers
- `Result<T>` / `Error` with `ProblemDetails` mapping
- EF Core read models (`AsNoTracking()`) — Dapper deferred to Milestone 4
- RFC 9457 `ProblemDetails` for API errors
- Scope: Create/Update/Assign/Remove Permission/Get (Delete deferred)

### Implementation Summary

#### CQRS Infrastructure (`ECommerce.Application.Common`)
- `Result<T>` / `Result` — discriminated union for success/failure with `Error`
- `Error` — structured error with Code, Message, optional metadata
- `ICommand` / `ICommand<TResult>` — command markers
- `IQuery<TResult>` — query marker
- `ICommandHandler` / `ICommandHandler<TResult>` — handler interfaces
- `IQueryHandler<TQuery, TResult>` — query handler interface
- `CommandDispatcher` / `QueryDispatcher` — lightweight dispatchers using `IServiceProvider`

#### DTOs (`ECommerce.Application.DTOs`)
- `RoleDto` — read model: Id, TenantId, Name, Description, PermissionCodes

#### Commands (`ECommerce.Application.Commands.Roles`)
- `CreateRoleCommand` — Name, Description, PermissionCodes → returns RoleId (Guid)
- `UpdateRoleCommand` — RoleId, Name, Description
- `AssignPermissionToRoleCommand` — RoleId, PermissionCode
- `RemovePermissionFromRoleCommand` — RoleId, PermissionCode

#### Queries (`ECommerce.Application.Queries.Roles`)
- `GetRoleByIdQuery` — RoleId → returns RoleDto
- `GetRolesQuery` — Page, PageSize → returns paginated IReadOnlyList<RoleDto>

#### Handler Interfaces (`ECommerce.Application.Handlers.Roles`)
- `ICreateRoleCommandHandler`, `IUpdateRoleCommandHandler`
- `IAssignPermissionToRoleCommandHandler`, `IRemovePermissionFromRoleCommandHandler`
- `IGetRoleByIdQueryHandler`, `IGetRolesQueryHandler`

#### Handler Implementations (`ECommerce.Infrastructure.Handlers.Roles`)
All 6 handlers using EF Core, `ITenantContext`, `ECommerceDbContext`:
- Commands validate tenant context, permission existence, role ownership
- Queries use `AsNoTracking()` with `IgnoreQueryFilters()` for tenant-scoped reads
- RolePermission join table managed explicitly in handlers

#### Dependency Injection (`ECommerce.Application.DependencyInjection`, `ECommerce.Infrastructure.DependencyInjection`)
- Dispatchers registered in Application layer
- Handler implementations registered in Infrastructure layer (separation of concerns)

#### API Endpoints (`ECommerce.API/Program.cs`)
| Endpoint | Method | Permission | Description |
|----------|--------|------------|-------------|
| `/api/roles` | POST | `roles.create` | Create role with permissions |
| `/api/roles/{roleId}` | GET | `roles.read` | Get role by ID with permissions |
| `/api/roles` | GET | `roles.read` | Paginated list of tenant roles |
| `/api/roles/{roleId}` | PUT | `roles.update` | Update role name/description |
| `/api/roles/{roleId}/permissions` | POST | `roles.assign-permission` | Assign permission to role |
| `/api/roles/{roleId}/permissions/{permissionCode}` | DELETE | `roles.assign-permission` | Remove permission from role |

- All endpoints use dispatchers and `AuthorizeAsync` with permission codes
- Error responses mapped to RFC 9457 `ProblemDetails`

#### Authorization
- Reuses existing `IPermissionService`, `PermissionRequirement`, `PermissionRequirementHandler`, `PermissionService`
- `PermissionPolicyProvider` generates dynamic policies from permission codes
- Explicit join entities `MembershipRole` / `RolePermission` for EF Core queries

### Testing

#### Unit Tests (`tests/ECommerce.UnitTests/Handlers/Roles/RoleHandlerTests.cs`)
13 tests covering all 6 handlers (SQLite file-based, FK enabled):
- Create: success, permission not found, no tenant context
- GetById: success, not found
- GetList: pagination, tenant isolation
- Update: success, not found
- Assign Permission: success, conflict (already assigned)
- Remove Permission: success, not found (not assigned)

#### Integration Tests
All 27 existing integration tests pass, including:
- `TenantAuthorizationTests` (16 tests): auth, tenant resolution, cross-tenant isolation
- `PermissionAuthorizationTests` (11 tests): permission-based auth flows
- `JwtValidationTests`: JWT startup validation, token validation

### Verification
- `dotnet build ECommerce.slnx --nologo` succeeds with 0 errors, only environmental NU1900 warnings
- `dotnet test ECommerce.slnx --nologo` passes: **145 tests total** (118 unit tests, 27 integration tests), 0 failures

### Files Created/Modified
- `src/ECommerce.Application/Common/Result.cs`, `Error.cs`, `ICommand.cs`, `IQuery.cs`, `ICommandHandler.cs`, `IQueryHandler.cs`, `CommandDispatcher.cs`, `QueryDispatcher.cs`
- `src/ECommerce.Application/DTOs/RoleDto.cs`
- `src/ECommerce.Application/Commands/Roles/CreateRoleCommand.cs`, `UpdateRoleCommand.cs`, `AssignPermissionToRoleCommand.cs`, `RemovePermissionFromRoleCommand.cs`
- `src/ECommerce.Application/Queries/Roles/GetRoleByIdQuery.cs`, `GetRolesQuery.cs`
- `src/ECommerce.Application/Handlers/Roles/RoleHandlerInterfaces.cs`
- `src/ECommerce.Infrastructure/Handlers/Roles/CreateRoleCommandHandler.cs`, `UpdateRoleCommandHandler.cs`, `AssignPermissionToRoleCommandHandler.cs`, `RemovePermissionFromRoleCommandHandler.cs`, `GetRoleByIdQueryHandler.cs`, `GetRolesQueryHandler.cs`
- `src/ECommerce.Application/DependencyInjection.cs`
- `src/ECommerce.Infrastructure/DependencyInjection.cs`
- `src/ECommerce.API/Program.cs`
- `tests/ECommerce.UnitTests/Handlers/Roles/RoleHandlerTests.cs`
- `docs/TODO.md`, `docs/DEVELOPMENT_LOG.md`, `docs/ARCHITECTURE.md`, `docs/PROJECT_GUIDE.md`