# Frontend Architecture

## 1. Overview
E-Commerce CMS Frontend

The application follows a feature-based Angular architecture
using standalone components.

## 2. Technology
- Angular CLI: 21.2.29
- Angular Core: 21.2.25
- TypeScript: 5.9.3
- RxJS: 7.8.2
- Node.js: 22.20.0
- Vitest: 4.1.12

## 3. Application Bootstrap
- Entry point: src/main.ts
- Bootstrap: bootstrapApplication()
- Root component: App
- Configuration: app.config.ts
- No root NgModule is used.

## 4. Application Configuration
Global providers:
- provideBrowserGlobalErrorListeners()
- provideRouter(routes)

## 5. Project Structure

### Navigation
- Admin Sidebar
- Admin Menu Configuration

### Products
- Product List
- Add/Edit Product
- Product Images
- Product Models
- Product Services
- Mock Data

### Orders
- Orders List
- Order Form
- Order Models
- Order Services
- Mock Data

### Access Control
- Users Management
- Roles Management
- Permission Management
- Permission Guard
- Permission Directive
- Notifications
- Shared Components
- Access Denied Page

### Pages
- Admin Page

## 6. Component Architecture
- Standalone components
- Separate TypeScript, HTML and CSS files
- Angular Signals for local state management
- Dependency Injection using inject()

## 7. Routing
- Centralized routes in app.routes.ts
- Routes generated partly from ADMIN_MENU
- Permission-based route protection
- permissionGuard used with canActivate
- Dynamic routes for editing users, products and orders
- Wildcard route redirects to root
- Lazy loading is not currently implemented in the inspected routes.

## 8. Access Control
Route permissions are defined through route data.
Examples:
- Users.View
- Users.Create
- Users.Edit
- Roles.View
- Roles.Create
- Roles.Edit
- Products.Edit
- Orders.View
- Orders.Edit

## 9. Current Limitations / Pending Investigation
- Authentication is not connected to the backend yet.
- HTTP configuration and interceptors need investigation.
- API integration needs investigation.
- State management strategy needs further investigation.
- Lazy loading may be considered in future optimization.
- Internationalization implementation needs investigation.

## 10. Development Principles
- Preserve existing functionality.
- Prefer feature-based organization.
- Keep components focused on presentation and interaction.
- Keep business logic in appropriate services.
- Document important architectural decisions.
- Update development log after significant changes.

## 11. Data Layer

The current application uses mock data and in-memory state.

### ProductsService
- Initializes state from MOCK_PRODUCTS.
- Uses Angular Signals.
- Supports CRUD operations.
- Supports SKU uniqueness validation.
- Supports publication status updates.

### OrdersService
- Initializes state from MOCK_ORDERS.
- Uses Angular Signals.
- Supports CRUD operations.
- Generates order numbers.
- Supports order status updates.

### RolesService
- Initializes state from MOCK_ROLES.
- Uses Angular Signals.
- Manages role permissions.
- Prevents deletion of system roles.

### UsersService
- Initializes state from MOCK_USER_RECORDS.
- Uses Signal for internal records.
- Uses Computed for resolved users.
- Resolves role assignments through RolesService.
- Supports user CRUD and activation.
- Supports removing role assignments.

### PermissionService
- Uses mock authenticated user ID.
- Derives permissions from assigned roles.
- Uses computed signals.
- Supports permission checks.

## 12. HTTP Integration Status

No HttpClient, provideHttpClient, HttpInterceptor
or httpResource usage was found in the inspected src/app TypeScript files.

Backend API integration is pending.

## 13. State Management

Current strategy:
- Angular Signals
- Computed Signals
- In-memory mock data
- No external state management library identified.
