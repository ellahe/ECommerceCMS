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

---

## Development Log Rules

For every significant implementation:

- Record the date.
- Describe the implemented feature.
- List important architectural or technical decisions.
- Record tests and their results.
- Mention known limitations and remaining tasks.

Only record work that has actually been completed.