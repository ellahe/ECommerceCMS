# Backend Project Context

## Project Overview

E-Commerce CMS is a multi-store e-commerce management system.

The backend is being developed independently from the Angular frontend.

## Current Development Focus

Backend foundation and architecture.

## Technology Stack

- ASP.NET Core 11
- .NET SDK 11.0.100
- C#
- PostgreSQL
- Entity Framework Core
- Dapper
- Clean Architecture
- Pragmatic DDD
- CQRS
- xUnit

## Architecture Decisions

- Clean Architecture for separation of concerns.
- Pragmatic DDD for domain modeling.
- CQRS to separate write and read operations.
- EF Core for commands and write operations.
- Dapper for queries and read operations.
- Shared Database and Shared Schema for multi-tenancy.

## Multi-Tenancy Model

- Each store is a tenant.
- Users may belong to multiple stores.
- Roles and permissions are scoped to stores.
- Tenant-specific data must be isolated.
- Cross-tenant access must be prevented.

## Repository Structure

```text
backend/
├── src/
│   ├── ECommerce.API/
│   ├── ECommerce.Application/
│   ├── ECommerce.Domain/
│   └── ECommerce.Infrastructure/
├── tests/
│   ├── ECommerce.IntegrationTests/
│   └── ECommerce.UnitTests/
└── docs/
```

## Development Environment

- Operating System: Windows
- Shell: PowerShell
- IDE: Visual Studio / VS Code
- SDK: .NET 11

## Current Implementation Status

The initial solution structure and project references have been created.

The following are architectural decisions but are not implemented yet:

- PostgreSQL integration
- EF Core configuration
- Dapper infrastructure
- Tenant resolution and isolation
- Authentication and authorization
- Business modules and API endpoints

## Parallel Development

Frontend and backend development use separate Git worktrees and branches.

Backend development must not modify frontend files unless explicitly requested.