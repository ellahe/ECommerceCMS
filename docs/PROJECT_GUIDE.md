# Project Guide — E-Commerce CMS (Angular 21)

## Overview

This is the frontend admin CMS for an e-commerce platform. It is an Angular 21 standalone application using Signals, `computed()`, `inject()`-based DI, functional route guards, and lazy-loaded components. All state is mock/in-memory — there is no backend or API integration.

- **Project root:** `F:\Repos\MyProject\frontend\cms`
- **Source root:** `cms/src/app/`
- **Test runner:** Vitest (`ng test`)
- **Build:** `ng build`
- **Languages:** en, fa (Persian, RTL), de, ar (Arabic, RTL)
- **Default language:** en

---

## 1. Sidebar Menus and Submenus

Defined in `cms/src/app/navigation/admin-menu.config.ts`. The menu is built from `baseAdminMenu` sections and leaves, then enriched with `routePath` and `requiredPermission` via `addAccessMetadata()`. Each item has localized labels (`en`/`fa`/`de`/`ar`) and a Lucide icon.

| Section | Icon | Submenus (path) |
|---------|------|-----------------|
| Dashboard | LucideLayoutDashboard | (root, no children) |
| Products | LucidePackage | Product List (`product-list`), Add Product (`add-product`), Categories (`categories`), Brands (`brands`), Attributes (`attributes`), Product Reviews (`reviews`) |
| Orders | LucideClipboardList | All Orders (`all`), Pending Orders (`pending`), Completed Orders (`completed`), Cancelled Orders (`cancelled`), Returns & Refunds (`returns`) |
| Inventory | LucideWarehouse | Product Stock (`stock`), Stock In (`stock-in`), Stock Out (`stock-out`), Stock History (`history`) |
| Customers | LucideUsers | Customer List (`list`), Customer Groups (`groups`), Customer Addresses (`addresses`) |
| Discounts & Campaigns | LucideBadgePercent | Coupons (`coupons`), Product Discounts (`products`), Sales Campaigns (`campaigns`) |
| Payments | LucideCreditCard | Transactions (`transactions`), Successful Payments (`successful`), Failed Payments (`failed`) |
| Shipping | LucideTruck | Shipping Methods (`methods`), Shipments (`shipments`), Order Tracking (`tracking`) |
| Content Management | LucidePanelsTopLeft | Pages (`pages`), Blog Articles (`blog`), Banners & Sliders (`banners`), Website Menus (`menus`) |
| Reports & Analytics | LucideChartNoAxesCombined | Sales Reports (`sales`), Order Reports (`orders`), Best Selling Products (`best-sellers`), Customer Reports (`customers`) |
| Users & Permissions | LucideShield | Admin Users (`admins`), Roles (`roles`) |
| Settings | LucideSettings2 | General Settings (`general`), Currency & Financial Settings (`currency`), SEO Settings (`seo`), SMS & Email Settings (`notifications`), Payment Gateway Settings (`payment-gateway`) |

**Sidebar component:** `cms/src/app/navigation/admin-sidebar.ts` + `admin-sidebar.html`. It filters menu items by the current user's permissions via `PermissionService`, tracks the active section from the router URL, and supports collapse/mobile toggle.

---

## 2. Route Paths and Page Components

Defined in `cms/src/app/app.routes.ts` and `cms/src/app/app.config.ts` (bootstrap via `provideRouter(routes)`).

| Route | Component File | Permission | Status |
|-------|---------------|------------|--------|
| `/` (root) | `cms/src/app/pages/admin-page.ts` (`AdminPage`) | Dashboard.View | Complete |
| `/access-denied` | `cms/src/app/access-control/shared/pages/access-denied-page.ts` (`AccessDeniedPage`) | — | Complete |
| `/users` | `cms/src/app/access-control/users/pages/users-list-page.ts` (`UsersListPage`) | Users.View | Complete |
| `/users/create` | `cms/src/app/access-control/users/pages/user-form-page.ts` (`UserFormPage`) | Users.Create | Complete |
| `/users/:id/edit` | `cms/src/app/access-control/users/pages/user-form-page.ts` (`UserFormPage`) | Users.Edit | Complete |
| `/roles` | `cms/src/app/access-control/roles/pages/roles-list-page.ts` (`RolesListPage`) | Roles.View | Complete |
| `/roles/create` | `cms/src/app/access-control/roles/pages/role-form-page.ts` (`RoleFormPage`) | Roles.Create | Complete |
| `/roles/:id/edit` | `cms/src/app/access-control/roles/pages/role-form-page.ts` (`RoleFormPage`) | Roles.Edit | Complete |
| `/products/product-list` | `cms/src/app/products/product-list-page.ts` (`ProductListPage`) | Products.View | Complete |
| `/products/add-product` | `cms/src/app/products/add-product-page.ts` (`AddProductPage`) | Products.Create | Complete |
| `/products/:id/edit` | `cms/src/app/products/add-product-page.ts` (`AddProductPage`) | Products.Edit | Complete |
| `/products/reviews` | `cms/src/app/product-reviews/product-review-list-page.ts` (`ProductReviewListPage`) | Products.View | Complete |
| `/orders` | `cms/src/app/orders/orders-list-page.ts` (`OrdersListPage`) | Orders.View | Complete |
| `/orders/pending` | `cms/src/app/orders/orders-list-page.ts` (`OrdersListPage`) | Orders.View | Complete |
| `/orders/completed` | `cms/src/app/orders/orders-list-page.ts` (`OrdersListPage`) | Orders.View | Complete |
| `/orders/cancelled` | `cms/src/app/orders/orders-list-page.ts` (`OrdersListPage`) | Orders.View | Complete |
| `/orders/returns` | `cms/src/app/orders/orders-list-page.ts` (`OrdersListPage`) | Orders.View | Complete |
| `/orders/create` | `cms/src/app/orders/order-form-page.ts` (`OrderFormPage`) | Orders.Edit | Complete |
| `/orders/:id/edit` | `cms/src/app/orders/order-form-page.ts` (`OrderFormPage`) | Orders.Edit | Complete |
| `/inventory/stock` | `cms/src/app/inventory/stock-overview-page.ts` (`StockOverviewPage`) | Inventory.View | Complete |
| `/inventory/stock-in` | `cms/src/app/inventory/stock-in-page.ts` (`StockInPage`) | Inventory.View | Complete |
| `/inventory/stock-out` | `cms/src/app/inventory/stock-out-page.ts` (`StockOutPage`) | Inventory.View | Complete |
| `/inventory/history` | `cms/src/app/inventory/stock-history-page.ts` (`StockHistoryPage`) | Inventory.View | Complete |

**Route resolution notes:**
- Section items without their own page (e.g. Categories, Brands, Customer List, Settings) fall through to `AdminPage` as a generic shell — they are menu placeholders, not implemented pages.
- `/inventory/stock`, `/inventory/stock-in`, `/inventory/stock-out`, `/inventory/stock-history` and `/products/reviews` use lazy `loadComponent`; all other pages are eagerly imported.
- Wildcard `**` redirects to `/`.
- Section index routes (e.g. `/products`) redirect to the first child.

**Route guard:** `cms/src/app/access-control/guards/permission.guard.ts` — functional `CanActivateFn` that checks `route.data['permission']` against `PermissionService`; redirects to `/access-denied` on failure.

---

## 3. Implementation Status

| Feature | Status | Notes |
|---------|--------|-------|
| Dashboard with metrics | Complete | `AdminPage` computes total orders, net sales, active products, customers from mock services |
| Product list (search, filters, publish toggle, delete) | Complete | `ProductListPage` |
| Product reviews (search, status/rating filters, details, approve/reject) | Complete | `ProductReviewListPage` + `ProductReviewsService` |
| Add / Edit product (form, images, SKU validation) | Complete | `AddProductPage` |
| Orders list (search, status/payment filters, pagination) | Complete | `OrdersListPage` |
| Order form (create/edit, items, status) | Complete | `OrderFormPage` |
| Users list (search, role/status filters, activate/deactivate, delete) | Complete | `UsersListPage` |
| User form (create/edit) | Complete | `UserFormPage` (routed, imported) |
| Roles list (search, delete, assigned users count) | Complete | `RolesListPage` |
| Role form (create/edit, permission matrix) | Complete | `RoleFormPage` (routed, imported) |
| Access denied page | Complete | `AccessDeniedPage` |
| Stock overview (summary cards, searchable/filterable table) | Complete | `StockOverviewPage` |
| Stock in (form, validation, transaction recording, stock increase) | Complete | `StockInPage` + `StockInService` |
| Stock out (form, validation, transaction recording, stock decrease, negative-stock prevention, status workflow) | Complete | `StockOutPage` + `StockOutService` |
| Stock history (unified transaction list, filters, search, pagination) | Complete | `StockHistoryPage` |
| Stock adjustment | Not Implemented | Menu item + permission exist; no page |
| Stock history | Not Implemented | Menu item + permission exist; no page |
| Categories / Brands / Attributes | Not Implemented | Menu items only; no pages |
| Customers sub-menus (beyond list) | Not Implemented | Menu items only |
| Discounts, Payments, Shipping, Content, Reports, Settings | Not Implemented | Menu items only; no pages |

---

## 4. Purpose of Each Page (Implemented)

### Dashboard (`cms/src/app/pages/admin-page.ts`)
Store overview. Displays four metric cards (total orders, net sales, active products, customers) with icons and locale-formatted numbers. Metrics are derived from `OrdersService`, `ProductsService`, and `UsersService`.

### Product List (`cms/src/app/products/product-list-page.ts`)
Catalog management. Searchable and filterable table (category, brand, publication status) with pagination. Supports toggling publication status and deleting products. Opens a product details dialog.

### Product Reviews (`cms/src/app/product-reviews/product-review-list-page.ts`)
Customer review moderation. Searchable and filterable table (moderation status, rating) with pagination. Columns show product (with review title), customer, rating, comment preview, submission date, and moderation status. Opens a review details dialog with the full comment. Approve/reject actions use the shared confirmation dialog and toast notifications; moderation is gated by `Products.Edit`. Reviews are stored in-memory in `ProductReviewsService` and reference existing product/customer mock IDs.

### Add / Edit Product (`cms/src/app/products/add-product-page.ts`)
Product creation and editing form. Fields: name, SKU (with uniqueness validation), category, brand, type (physical/digital/service), descriptions, prices, inventory (quantity, minimum, warehouse, status), publication status, featured flag, main image + gallery. Image validation (type/size). Reuses `ProductsService`.

### Orders List (`cms/src/app/orders/orders-list-page.ts`)
Order management. Searchable and filterable table (status, payment status) with pagination. Supports updating order status and deleting orders. Opens an order details dialog showing items, subtotal, shipping, total, and shipping address.

### Order Form (`cms/src/app/orders/order-form-page.ts`)
Order creation and editing. Reactive form with customer details, order items (product + quantity, dynamic line items), totals (subtotal + shipping), currency, status, payment status, and notes. Navigates back to orders list on save.

### Users List (`cms/src/app/access-control/users/pages/users-list-page.ts`)
User account management. Searchable and filterable table (role, active/inactive) with pagination. Supports activating/deactivating and deleting users. Opens a user details dialog.

### User Form (`cms/src/app/access-control/users/pages/user-form-page.ts`)
User creation and editing. (Component exists and is routed; full field set follows the same reactive-form pattern as other forms.)

### Roles List (`cms/src/app/access-control/roles/pages/roles-list-page.ts`)
Role management. Searchable table with assigned-user count. Supports deleting non-system roles (system roles are protected).

### Role Form (`cms/src/app/access-control/roles/pages/role-form-page.ts`)
Role creation and editing with permission matrix grouped by module. (Component exists and is routed.)

### Stock Overview (`cms/src/app/inventory/stock-overview-page.ts`)
Inventory monitoring. Four summary cards (total products, total stock, low-stock, out-of-stock). Searchable and filterable product table (Product, SKU, Available Stock, Minimum Stock, Status). Status derived from quantity vs minimumQuantity.

### Stock In (`cms/src/app/inventory/stock-in-page.ts`)
Receive new stock. Form: product selection (only inventory-tracked products), quantity (required, min 1), unit cost (optional), reference number (optional), notes (optional). On submit, records a transaction and increases the product's inventory quantity via `StockInService` → `ProductsService`. Shows a transaction history table. Form fields use a responsive CSS grid: 3 columns on desktop, 2 on tablet, 1 on mobile; notes field spans full width on all breakpoints.

### Stock Out (`cms/src/app/inventory/stock-out-page.ts`)
Ship stock. Form: product selection (only inventory-tracked products), quantity (required, min 1, max available stock), reference number (optional), notes (optional). On submit, creates a draft transaction (no stock change). Stock quantity decreases only when the transaction is approved. Shows a transaction history table with status filter and edit/approve/reject/submit/reopen actions. Approved transactions are locked. Form fields use a responsive CSS grid: 3 columns on desktop, 2 on tablet, 1 on mobile; notes field spans full width on all breakpoints.

### Stock History (`cms/src/app/inventory/stock-history-page.ts`)
Unified transaction history. Combines Stock In and Stock Out transactions into a single table sorted by date (newest first). Shows transaction ID, date, product, SKU, type (Stock In / Stock Out), quantity, reference, and status. Filters: transaction type, status (Draft/Pending/Rejected/Approved), product, date range, and search (product name, SKU, reference). Pagination (15 per page). Summary cards for total, pending, and approved counts. Approved transactions highlighted with a distinct row background. Reads from `StockInService` and `StockOutService` via Signals — no data duplication; reflects edits and status changes in real time.

**Data flow:** `StockHistoryPage.allTransactions` is an Angular `computed()` that reads both `StockInService.stockInTransactions` and `StockOutService.stockOutTransactions` signals. When a transaction is created, edited, or has its status changed in either Stock In or Stock Out, the service signal updates, and `allTransactions` re-evaluates automatically — Stock History always reflects the current state of both services without any separate data store. Route: `/inventory/history` (lazy-loaded via `loadComponent`).

### Access Denied (`cms/src/app/access-control/shared/pages/access-denied-page.ts`)
Shown when the `permissionGuard` blocks navigation.

---

## 5. Important Files

### Components / Pages
| File | Purpose |
|------|---------|
| `cms/src/app/app.ts` | Root component: language/mobile-menu/login state, logout placeholder |
| `cms/src/app/pages/admin-page.ts` + `admin-page.html` | Dashboard shell + metric cards |
| `cms/src/app/navigation/admin-sidebar.ts` + `admin-sidebar.html` | Navigation sidebar with permission filtering |
| `cms/src/app/products/product-list-page.ts` + `product-list-page.html` | Product catalog |
| `cms/src/app/product-reviews/product-review-list-page.ts` + `product-review-list-page.html` | Product review moderation list + details dialog |
| `cms/src/app/products/add-product-page.ts` + `add-product-page.html` | Product create/edit form |
| `cms/src/app/orders/orders-list-page.ts` + `orders-list-page.html` | Orders list |
| `cms/src/app/orders/order-form-page.ts` + `order-form-page.html` | Order create/edit form |
| `cms/src/app/access-control/users/pages/users-list-page.ts` + `users-list-page.html` | Users list |
| `cms/src/app/access-control/roles/pages/roles-list-page.ts` + `roles-list-page.html` | Roles list |
| `cms/src/app/inventory/stock-overview-page.ts` + `stock-overview-page.html` | Stock overview |
| `cms/src/app/inventory/stock-in-page.ts` + `stock-in-page.html` | Stock in form + transactions |
| `cms/src/app/inventory/stock-out-page.ts` + `stock-out-page.html` | Stock out form + transactions |
| `cms/src/app/inventory/stock-history-page.ts` + `stock-history-page.html` | Stock history (combined in/out) with filters and pagination |
| `cms/src/app/access-control/shared/components/toast-host.ts` | Toast notification host |

### Styles (co-located CSS per page)
- `admin-page.css`, `stock-overview-page.css`, `stock-in-page.css`, `stock-out-page.css`, `stock-history-page.css`, `order-form-page.css`, `product-list-page.css`, `add-product-page.css`, `admin-sidebar.css`, `toast-host.css`

### Services
| File | Responsibility |
|------|----------------|
| `cms/src/app/admin-language.service.ts` | Language (`en`/`fa`/`de`/`ar`), direction (`ltr`/`rtl`), shell copy text |
| `cms/src/app/products/products.service.ts` | Product CRUD + signal state (`MOCK_PRODUCTS`) |
| `cms/src/app/product-reviews/product-reviews.service.ts` | Product review signal state + approve/reject/status updates (`MOCK_PRODUCT_REVIEWS`) |
| `cms/src/app/orders/orders.service.ts` | Order CRUD + signal state (`MOCK_ORDERS`) |
| `cms/src/app/access-control/services/users.service.ts` | User CRUD + computed users from records + roles |
| `cms/src/app/access-control/services/roles.service.ts` | Role CRUD + signal state (`MOCK_ROLES`) |
| `cms/src/app/inventory/stock-in.service.ts` | Stock-in transaction recording + product stock increase, status workflow (draft/pending/rejected/approved) |
| `cms/src/app/inventory/stock-out.service.ts` | Stock-out transaction recording + product stock decrease, negative-stock prevention, status workflow |
| `cms/src/app/access-control/services/notification.service.ts` | Toast notifications (success/error/info) |
| `cms/src/app/access-control/services/permission.service.ts` | Permission checks from mock user's roles |

### Models
| File | Contents |
|------|----------|
| `cms/src/app/products/product.models.ts` | `Product`, `ProductInventory`, `Category`, `Brand`, `Warehouse`, `ProductDraft`, `ProductType`, `StockStatus`, `PublicationStatus`, `CurrencyCode` |
| `cms/src/app/product-reviews/product-review.models.ts` | `ProductReview`, `ProductReviewStatus`, `ProductReviewStatusFilter`, `ProductReviewRatingFilter` |
| `cms/src/app/orders/order.models.ts` | `Order`, `OrderItem`, `OrderDraft`, `OrderStatus`, `PaymentStatus` |
| `cms/src/app/access-control/models/access-control.models.ts` | `User`, `UserRecord`, `UserDraft`, `Role`, `Permission`, `RoleDraft`, `LocalizedText` |
| `cms/src/app/inventory/inventory.models.ts` | `StockOverviewRow`, `StockOverviewStatus`, `StockInTransaction`, `StockOutTransaction`, `StockOutRecordInput`, `TransactionStatus`, `EditableTransactionStatus` |
| `cms/src/app/navigation/admin-menu.config.ts` | `AdminLanguage`, `LocalizedLabel`, `AdminMenuItem`, `ADMIN_MENU` |

### Mock Data
| File | Contents |
|------|----------|
| `cms/src/app/products/product-mock-data.ts` | `MOCK_PRODUCTS` (8 products), `PRODUCT_CATEGORIES`, `PRODUCT_BRANDS`, `PRODUCT_WAREHOUSES`, `EXISTING_PRODUCT_SKUS` |
| `cms/src/app/product-reviews/product-reviews.mock.ts` | `MOCK_PRODUCT_REVIEWS` (9 reviews referencing existing product/customer IDs) |
| `cms/src/app/orders/order-mock-data.ts` | `MOCK_ORDERS` (8 orders, seeded from products) |
| `cms/src/app/access-control/mock-data/users.mock.ts` | `MOCK_USER_RECORDS` (8 users) |
| `cms/src/app/access-control/mock-data/roles.mock.ts` | `MOCK_ROLES` (8 roles with permissions) |
| `cms/src/app/access-control/mock-data/permissions.mock.ts` | `MOCK_PERMISSIONS` (module.action IDs) |
| `cms/src/app/access-control/mock-data/session.mock.ts` | `MOCK_AUTHENTICATED_USER_ID = 'user-001'` |

### Copy / Localization
| File | Key Type |
|------|----------|
| `cms/src/app/admin-language.service.ts` | `ShellCopyKey` (shell UI) |
| `cms/src/app/inventory/inventory-overview.copy.ts` | `InventoryCopyKey` |
| `cms/src/app/orders/orders-page.copy.ts` | `OrdersCopyKey` |
| `cms/src/app/products/product-list.copy.ts` | `ProductListCopyKey` |
| `cms/src/app/products/product-page.copy.ts` | `ProductPageCopyKey` |
| `cms/src/app/product-reviews/product-reviews.copy.ts` | `ProductReviewsCopyKey` (en/fa/de/ar) |
| `cms/src/app/access-control/i18n/access-control.copy.ts` | `AccessCopyKey` + `localizedPermissionLabel()`, `localizedRoleName()`, `localizedRoleDescription()` |

### Tests
- `cms/src/app/app.spec.ts` — shell navigation, language switching, product catalog, users/roles routing, orders, stock overview route
- `cms/src/app/inventory/stock-overview-page.spec.ts` — metrics, search/filter, stock status, minimum stock column
- `cms/src/app/inventory/stock-in-page.spec.ts` — trackable products, validation, transaction recording + stock increase, success/error notifications, edit, status transitions, lock behavior
- `cms/src/app/inventory/stock-out-page.spec.ts` — trackable products, validation, negative-stock prevention, transaction recording + stock decrease, success/error notifications, edit, status transitions, lock behavior
- `cms/src/app/inventory/stock-in.service.spec.ts` — service-level tests for all status transitions, stock calculations, double-approval prevention
- `cms/src/app/inventory/stock-out.service.spec.ts` — service-level tests for all status transitions, stock calculations, double-approval prevention
- `cms/src/app/inventory/stock-history-page.spec.ts` — transaction combining, Stock In/Out visibility, all-status visibility, edit and status-change reflection, product filtering, search, date range, sorting, pagination, status badges, filter clearing, summary counts
- `cms/src/app/product-reviews/product-review-list-page.spec.ts` — rendering, search, status/rating filters, pagination, filter clearing, approve/reject confirmation, details dialog, permission gating, and en/fa/de/ar direction
- `cms/src/app/product-reviews/product-reviews.service.spec.ts` — seeding, product/customer reference integrity, approve/reject/setStatus, unknown IDs

---

## 6. Services, Models, and Responsibilities

### ProductsService (`products/products.service.ts`)
Holds `MOCK_PRODUCTS` in a writable `signal`, exposed as read-only `products`. Provides `getById`, `create`, `update`, `delete`, `skuExists`, `setPublicationStatus`. Used by Product List, Add Product, Order Form, Stock Overview, and Stock In.

### OrdersService (`orders/orders.service.ts`)
Holds `MOCK_ORDERS` in a writable `signal`, exposed as read-only `orders`. Provides `getById`, `create` (auto-generates order number), `update`, `setStatus`, `delete`. Used by Orders List, Order Form, and Dashboard (metrics).

### UsersService (`access-control/services/users.service.ts`)
Holds `MOCK_USER_RECORDS` in a signal; `users` is a `computed()` that resolves each record's `roleIds` into full `Role` objects via `RolesService`. Provides `getById`, `create`, `update`, `setActive`, `delete`, `removeRoleAssignments`. Used by Users List, Dashboard (customer count), and PermissionService.

### RolesService (`access-control/services/roles.service.ts`)
Holds `MOCK_ROLES` in a writable `signal`, exposed as read-only `roles`. Provides `getById`, `create`, `update`, `delete` (blocks system roles). Used by Roles List and UsersService.

### StockInService (`inventory/stock-in.service.ts`)
Holds stock-in transactions in a signal. `record(input)` creates a draft transaction without changing stock. `edit(input)` updates draft/pending/rejected transactions without stock changes. `approve()` increases `product.inventory.quantity` via `ProductsService.update()` and locks the transaction. `reject()` and `submitForApproval()` / `reopen()` manage status transitions. Prevents duplicate stock approval. `canEdit()` returns `false` for approved. Used by Stock In page.

### StockOutService (`inventory/stock-out.service.ts`)
Holds stock-out transactions in a signal. `record(input)` creates a draft transaction without changing stock. `edit(input)` updates draft/pending/rejected transactions without stock changes. `approve()` decreases `product.inventory.quantity` via `ProductsService.update()` after validating quantity does not exceed available stock, and locks the transaction. `reject()` and `submitForApproval()` / `reopen()` manage status transitions. Prevents duplicate stock approval and negative stock. `canEdit()` returns `false` for approved. Used by Stock Out page.

### NotificationService (`access-control/services/notification.service.ts`)
Single toast slot held in a `signal`. `success()` / `error()` / `info()` set the current message; `dismiss()` clears it. Used by all form pages.

### PermissionService (`access-control/services/permission.service.ts`)
Reads the mock authenticated user (`user-001` by default) via `UsersService`, computes `grantedPermissionIds` as a `computed()` set. Provides `hasPermission`, `hasAnyPermission`, `hasAllPermissions`, `setMockUser`. Used by the route guard, `HasPermissionDirective`, and sidebar filtering.

### Models
- **Product** — catalog item with `inventory: ProductInventory | null` (null for digital/service), `publicationStatus`, prices, category/brand/warehouse IDs.
- **Order** — order with items, status/payment status, totals, currency, shipping address.
- **User / UserRecord** — account with `roleIds`; `User` resolves roles via `RolesService`.
- **Role / Permission** — RBAC: roles hold `Permission[]`; permissions are `module.action` IDs.
- **StockOverviewRow** — product + derived available stock + status for the overview table.
- **StockInTransaction** — recorded stock-in event with product, quantity, unit cost, reference, notes, status, timestamp, approval timestamp.
- **StockOutTransaction** — recorded stock-out event with product, quantity, reference, notes, status, timestamp, approval timestamp.
- **TransactionStatus** — `'draft' | 'pending' | 'rejected' | 'approved'`; controls editability and stock application.
- **EditableTransactionStatus** — `'draft' | 'pending' | 'rejected'`; statuses that allow editing.

---

## 7. Stock Status Workflow and Business Rules

### Status Lifecycle

```
Draft → Pending → Approved (final)
   ↓     ↓     ↗
   └─ Rejected ←─┘
   └─ Reopen → Draft (from Pending or Rejected)
```

- **Draft**: Initial state when a transaction is created. Editable. No stock impact.
- **Pending**: Submitted for approval. Editable. No stock impact.
- **Rejected**: Rejected by an approver. Editable (can be reopened to Draft). No stock impact.
- **Approved**: Final state. Stock quantity is applied (increase for Stock In, decrease for Stock Out). Permanently locked — cannot be edited, approved again, rejected, or reopened.

### Stock Application Rules

1. **No immediate stock impact**: Creating or editing a transaction (in Draft, Pending, or Rejected status) does not change product stock.
2. **Stock applies on approval only**: When a transaction transitions to Approved, `ProductsService.update()` is called to adjust `product.inventory.quantity` (increase for Stock In, decrease for Stock Out).
3. **No duplicate stock updates**: Approving an already-approved transaction is rejected by the service layer — stock is applied exactly once per transaction.
4. **Stock Out validation**: Approving a Stock Out transaction validates that the requested quantity does not exceed current available stock. If it does, approval fails and stock is unchanged.
5. **Safe status transitions**: Rejecting or reopening a transaction does not reverse any stock changes, because stock only changes at approval time.

### Edit Lock

Transactions with `approved` status are permanently locked:
- The UI hides the Edit button and shows a "transaction is finally approved and cannot be edited" hint.
- The service layer's `edit()` method returns `undefined` for approved transactions.
- The route guard and component logic enforce this at both UI and business logic levels.

---


---

## 7. Angular 21 Architecture

### Standalone Components
Every component is `standalone: true`. There is no `NgModule`. The app bootstraps via `appConfig` with `provideRouter(routes)`. Components import only what they need (e.g. `ReactiveFormsModule`, `RouterLink`, Lucide icons).

### Signals
State is held in `signal` / `WritableSignal` and exposed as read-only via `.asReadonly()`:
- `productsService.products`, `ordersService.orders`, `stockInService.stockInTransactions`
- Local UI state: `searchTerm`, `statusFilter`, `page`, `selectedOrder`, `submitted`, etc.

### computed()
Derived state is computed reactively:
- `AdminPage.metrics`, `totalOrders`, `netSales`, `activeProducts`, `customers`
- `UsersListPage.filteredUsers`, `totalPages`, `visibleUsers`
- `OrdersListPage.filteredOrders`, `visibleOrders`
- `ProductListPage.filteredProducts`, `canChangePublicationStatus`
- `StockOverviewPage.inventoryRows`, `filteredRows`, `totalStockQuantity`, `lowStockCount`, `outOfStockCount`
- `StockInPage.trackableProducts`
- `AdminSidebar.menu`, `isRtl`
- `PermissionService.currentUser`, `grantedPermissionIds`

### Dependency Injection
`inject()` is used in constructors/top-level for all services (`AdminLanguageService`, `ProductsService`, `OrdersService`, `UsersService`, `RolesService`, `StockInService`, `NotificationService`, `PermissionService`, `ActivatedRoute`, `Router`, `FormBuilder`, `DestroyRef`). All services are `providedIn: 'root'`.

### Routing
`provideRouter(routes)` in `app.config.ts`. Routes are defined in `app.routes.ts` with:
- Eager components for most pages
- `loadComponent` lazy loading for `/inventory/stock` and `/inventory/stock-in`
- `canActivate: [permissionGuard]` on protected routes
- `data` with `menuId`, `menuLabel`, `permission` for sidebar integration
- Wildcard redirect to `/`

### Templates
Angular modern control flow (`@if`, `@for`, `@switch`) is used throughout. All pages bind `[attr.dir]="i18n.direction()"` for RTL. Number/date formatting uses `Intl.NumberFormat` / `Intl.DateTimeFormat` with locale maps (`en-US`, `fa-IR`, `de-DE`, `ar-SA`).

---

## 8. Mock Data Flow and Feature Relationships

```
MOCK_PRODUCTS  ─────────────┐
                            │
MOCK_ORDERS ← uses ─────────┤  (order items reference productId)
                            │
MOCK_USER_RECORDS ─────────┤
                            │
MOCK_ROLES ← uses ──────────┤  (roles reference permissionIds)
MOCK_PERMISSIONS ───────────┘
                            │
MOCK_AUTHENTICATED_USER_ID ─┤  (user-001 has role-admin + role-inventory-manager)
                            │
PermissionService ─────────┤  (grants permissions from user's roles)
                            │
route guard ───────────────┘  (blocks unauthorized routes)

ProductsService ──┐
                  │
StockInService ───┘  (record() increases product.inventory.quantity)
```

**Key relationships:**
- Orders reference products via `order.items[].productId`; order item names/SKUs/prices are snapshotted from `MOCK_PRODUCTS` at order creation time (`order-mock-data.ts`).
- Stock In reads from `ProductsService` and writes back to it via `update()`, so stock increases are reflected in Stock Overview and Product List.
- Users reference roles via `roleIds`; `UsersService` joins with `RolesService` to resolve full role objects.
- PermissionService derives granted permissions from the mock user's roles; the authenticated user (`user-001`) has `role-admin` and `role-inventory-manager`, giving broad access including `Inventory.StockIn`.
- All state is in-memory; page reloads reset mock data. No `localStorage` or backend persistence.

---

## 9. Localization (en/fa/de/ar) and RTL

### Language service
`cms/src/app/admin-language.service.ts`:
- `language = signal<AdminLanguage>('en')` — `AdminLanguage = 'en' | 'fa' | 'de' | 'ar'`
- `direction = computed(() => this.language() === 'fa' || this.language() === 'ar' ? 'rtl' : 'ltr')`
- `text(key)` returns the localized string for the current language
- `setLanguage(event)` reads a `<select>` value and updates the signal

### Copy files
Each feature has its own typed copy file following the pattern:
```ts
const english = { ... } satisfies Record<string, string>;
export type XxxCopyKey = keyof typeof english;
const persian: Record<XxxCopyKey, string> = { ... };
const german: Record<XxxCopyKey, string> = { ... };
export const XXX_COPY: Record<AdminLanguage, Record<XxxCopyKey, string>> = { en: english, fa: persian, de: german };
export function xxxText(language, key) { return XXX_COPY[language][key]; }
```

Copy files:
- Shell UI: `admin-language.service.ts` (`ShellCopyKey`)
- Inventory: `inventory/inventory-overview.copy.ts` (`InventoryCopyKey`)
- Orders: `orders/orders-page.copy.ts` (`OrdersCopyKey`)
- Products: `products/product-list.copy.ts`, `products/product-page.copy.ts`
- Product reviews: `product-reviews/product-reviews.copy.ts`
- Access control: `access-control/i18n/access-control.copy.ts` (`AccessCopyKey`)

### Inline localized data
`product-mock-data.ts` localizes category/brand/warehouse names inline:
```ts
{ id: 'electronics', name: { en: 'Mobile & accessories', fa: 'موبایل و لوازم جانبی', de: 'Mobilgeräte & Zubehör' } }
```

### RTL
- Every page template binds `[attr.dir]="i18n.direction()"`.
- Persian (`fa`) and Arabic (`ar`) switch the whole page to `dir="rtl"`; English (`en`) and German (`de`) use `dir="ltr"`. Numeric inputs use `dir="ltr"`.
- Number formatting: `en-US`, `fa-IR`, `de-DE`, `ar-SA` via `Intl.NumberFormat`.
- Date formatting: `en-US`, `fa-IR`, `de-DE`, `ar-SA` via `Intl.DateTimeFormat`.
- The admin sidebar computes `isRtl` from the language input.

### Access control permission labels
`access-control.copy.ts` provides `localizedPermissionLabel()` and `localizedRoleName()`/`localizedRoleDescription()` for displaying permissions and roles in the user's language, with German using `Module: Action` order and others using `Action Module`.

---

## How Features Work Together (Component → Service → Model)

**Dashboard:** `AdminPage` injects `OrdersService`, `ProductsService`, `UsersService`. It exposes `computed()` metrics (`totalOrders`, `netSales`, `activeProducts`, `customers`) that read from each service's read-only signal. The template iterates `metrics()` and renders locale-formatted values.

**Product List → Product:** `ProductListPage` reads `productsService.products` (signal), applies search/category/brand/status filters via `computed()`, paginates, and calls `productsService.setPublicationStatus()` / `delete()` on user actions. Products come from `MOCK_PRODUCTS` via `ProductsService`.

**Stock In → Stock Overview:** `StockInPage` form submits to `StockInService.record()`, which reads the product from `ProductsService`, validates inventory exists, creates a `StockInTransaction`, then calls `productsService.update()` to increment `inventory.quantity`. Because `StockOverviewPage` reads the same `productsService.products` signal, the stock increase is immediately reflected in summary cards and the stock table.

**Orders → Products:** `OrderFormPage` creates an `Order` whose items snapshot `productName`, `sku`, and `unitPrice` (from `salePrice ?? regularPrice`) from `MOCK_PRODUCTS` via `OrdersService.create()`. The order is independent of subsequent product stock changes.

**Access control:** `PermissionService` reads `UsersService.users()` (computed from `MOCK_USER_RECORDS` + `MOCK_ROLES`) and builds a `grantedPermissionIds` set. The `permissionGuard` and `HasPermissionDirective` consult this set to gate routes and UI elements. The sidebar filters menu items the same way.
