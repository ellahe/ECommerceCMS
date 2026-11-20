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

---

## Development Log Rules

For every significant implementation:

- Record the date.
- Describe the implemented feature.
- List important architectural or technical decisions.
- Record tests and their results.
- Mention known limitations and remaining tasks.

Only record work that has actually been completed.