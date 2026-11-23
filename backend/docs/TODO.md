# Backend TODO

## 1. Foundation

- [x] Create backend solution structure.
- [x] Establish separate backend Git worktree.
- [x] Agree on architecture and technology decisions.
- [x] Create backend documentation files.
- [x] Review API startup configuration.
- [x] Remove template WeatherForecast functionality.
- [x] Configure dependency injection.

## 2. Database and Persistence

- [x] Add EF Core and PostgreSQL provider.
- [x] Configure PostgreSQL connection.
- [x] Create DbContext.
- [x] Configure entity mappings.
- [x] Set up database migrations.
- [ ] Implement Dapper read infrastructure.
- [x] Add database integration tests.

## 3. Multi-Tenancy and Identity

- [x] Design Tenant and Store domain models.
- [x] Design User and Store membership.
- [x] Design tenant-scoped Roles and Permissions.
- [x] Implement tenant resolution.
- [x] Implement tenant isolation in EF Core.
- [ ] Enforce TenantId filtering in Dapper.
- [x] Add cross-tenant security tests.
- [x] Prevent Membership TenantId changes after creation.

## 4. Application Architecture

- [ ] Establish CQRS command and query patterns.
- [ ] Implement command handlers.
- [ ] Implement query handlers.
- [ ] Add request validation.
- [ ] Define consistent error handling.
- [ ] Define API response conventions.

## 5. Authentication and Authorization

- [x] Design authentication flow.
- [x] Implement authentication.
- [x] Implement authorization policies.
- [x] Implement role and permission checks.
- [x] Add authentication and authorization tests.
- [x] Mandatory JWT validation (fail fast on missing key/issuer/audience).
- [x] User status validation during tenant resolution.
- [x] RequireTenant authorization policy for tenant-scoped endpoints.
- [x] Tenant claim/header conflict rejection.
- [x] Permission-based authorization with dynamic policies.
- [x] Explicit join tables for MembershipRole and RolePermission.

## 6. Business Modules

- [ ] Products
- [ ] Product Categories
- [ ] Product Attributes
- [ ] Brands
- [ ] Inventory
- [ ] Orders
- [ ] Customers

## 7. Quality and Delivery

- [x] Configure structured logging.
- [x] Add API documentation.
- [x] Improve integration test coverage.
- [x] Resolve build warnings (NU1510, CS8629).
- [ ] Review security and tenant isolation.
- [ ] Prepare deployment configuration.