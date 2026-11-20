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

- [ ] Add EF Core and PostgreSQL provider.
- [ ] Configure PostgreSQL connection.
- [ ] Create DbContext.
- [ ] Configure entity mappings.
- [ ] Set up database migrations.
- [ ] Implement Dapper read infrastructure.
- [ ] Add database integration tests.

## 3. Multi-Tenancy and Identity

- [x] Design Tenant and Store domain models.
- [x] Design User and Store membership.
- [x] Design tenant-scoped Roles and Permissions.
- [ ] Implement tenant resolution.
- [ ] Implement tenant isolation in EF Core.
- [ ] Enforce TenantId filtering in Dapper.
- [ ] Add cross-tenant security tests.

## 4. Application Architecture

- [ ] Establish CQRS command and query patterns.
- [ ] Implement command handlers.
- [ ] Implement query handlers.
- [ ] Add request validation.
- [ ] Define consistent error handling.
- [ ] Define API response conventions.

## 5. Authentication and Authorization

- [ ] Design authentication flow.
- [ ] Implement authentication.
- [ ] Implement authorization policies.
- [ ] Implement role and permission checks.
- [ ] Add authentication and authorization tests.

## 6. Business Modules

- [ ] Products
- [ ] Product Categories
- [ ] Product Attributes
- [ ] Brands
- [ ] Inventory
- [ ] Orders
- [ ] Customers

## 7. Quality and Delivery

- [ ] Configure structured logging.
- [ ] Add API documentation.
- [ ] Improve integration test coverage.
- [ ] Review security and tenant isolation.
- [ ] Prepare deployment configuration.