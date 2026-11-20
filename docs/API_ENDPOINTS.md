# API Endpoints

## Status
No API endpoints implemented yet.

## Planned Endpoints (not implemented)
- Tenants/Stores: CRUD for stores (tenants)
- Users: user management scoped to stores
- Roles/Permissions: store-scoped role and permission assignment
- Products: product catalog (tenant-scoped)
- Orders: order management (tenant-scoped)

## Endpoint Convention
- All tenant-scoped endpoints must validate tenant ownership and prevent IDOR.
- Authentication: JWT bearer (to be implemented).
- Authorization: store-scoped roles and permissions (to be implemented).
