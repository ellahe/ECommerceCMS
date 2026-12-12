# Project Guide — E-Commerce CMS (Angular 21)

## Overview

This is the frontend admin CMS for an e-commerce platform. It is an Angular 21 standalone application using Signals, `computed()`, `inject()`-based DI, functional route guards, and lazy-loaded components. All state is mock/in-memory — there is no backend or API integration.

- **Project root:** `cms/`
- **Source root:** `cms/src/app/`
- **Test runner:** Vitest (`ng test`)
- **Build:** `ng build`
- **Languages:** en, fa (Persian, RTL), de, ar (Arabic, RTL)
- **Default language:** en

---

## 1. Sidebar Menus and Submenus

Defined in `cms/src/app/navigation/admin-menu.config.ts`. The menu is built from `baseAdminMenu` sections and leaves, then enriched with `routePath` and `requiredPermission` via `addAccessPermission()`. Each item has localized labels (`en`/`fa`/`de`/`ar`) and a Lucide icon.

| Section | Icon | Submenus (path) |
|---------|------|-----------------|
| Dashboard | LucideLayoutDashboard | (root, no children) |
| Products | LucidePackage | Product List (`product-list`), Add Product (`add-product`), Categories (`categories`), Brands (`brands`), Attributes (`attributes`), Variants (`variants`), Product Reviews (`reviews`) |
| Orders | LucideClipboardList | All Orders (`all`), Pending Orders (`pending`), Completed Orders (`completed`), Cancelled Orders (`cancelled`), Returns & Refunds (`returns`) |
| Inventory | LucideWarehouse | Product Stock (`stock`), Stock In (`stock-in`), Stock Out (`stock-out`), Stock History (`history`) |
| Customers | LucideUsers | Customer List (`list`), Customer Groups (`groups`) |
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
| `/products/categories` | `cms/src/app/categories/category-list-page.ts` (`CategoryListPage`) | Categories.View | Complete |
| `/products/categories/add` | `cms/src/app/categories/category-form-page.ts` (`CategoryFormPage`) | Categories.Create | Complete |
| `/products/categories/:id/edit` | `cms/src/app/categories/category-form-page.ts` (`CategoryFormPage`) | Categories.Edit | Complete |
| `/products/brands` | `cms/src/app/brands/brand-list-page.ts` (`BrandListPage`) | Brands.View | Complete |
| `/products/brands/add` | `cms/src/app/brands/brand-form-page.ts` (`BrandFormPage`) | Brands.Create | Complete |
| `/products/brands/:id/edit` | `cms/src/app/brands/brand-form-page.ts` (`BrandFormPage`) | Brands.Edit | Complete |
| `/products/attributes` | `cms/src/app/attributes/attribute-list-page.ts` (`AttributeListPage`) | Attributes.View | Complete |
| `/products/attributes/add` | `cms/src/app/attributes/attribute-form-page.ts` (`AttributeFormPage`) | Attributes.Create | Complete |
| `/products/attributes/:id/edit` | `cms/src/app/attributes/attribute-form-page.ts` (`AttributeFormPage`) | Attributes.Edit | Complete |
| `/products/variants` | `cms/src/app/variants/variant-list-page.ts` (`VariantListPage`) | Variants.View | Complete |
| `/products/variants/add` | `cms/src/app/variants/variant-form-page.ts` (`VariantFormPage`) | Variants.Create | Complete |
| `/products/variants/:id/edit` | `cms/src/app/variants/variant-form-page.ts` (`VariantFormPage`) | Variants.Edit | Complete |
| `/products/:id/edit` | `cms/src/app/products/add-product-page.ts` (`AddProductPage`) | Products.Edit | Complete |
| `/orders` | `cms/src/app/orders/orders-list-page.ts` (`OrdersListPage`) | Orders.View | Complete |
| `/orders/pending` | `cms/src/app/orders/orders-list-page.ts` (`OrdersListPage`) | Orders.View | Complete |
| `/orders/completed` | `cms/src/app/orders/orders-list-page.ts` (`OrdersListPage`) | Orders.View | Complete |
| `/orders/cancelled` | `cms/src/app/orders/orders-list-page.ts` (`OrdersListPage`) | Orders.View | Complete |
| `/orders/returns` | `cms/src/app/orders/orders-list-page.ts` (`OrdersListPage`) | Orders.View | Complete |
| `/orders/create` | `cms/src/app/orders/order-form-page.ts` (`OrderFormPage`) | Orders.Edit | Complete |
| `/orders/:id/edit` | `cms/src/app/orders/order-form-page.ts` (`OrderFormPage`) | Orders.Edit | Complete |
| `/inventory/stock` | `cms/src/app/inventory/stock-overview-page.ts` (`StockOverviewPage`) | Inventory.View | Complete |
| `/inventory/stock-in` | `cms/src/app/inventory/stock-in-page.ts` (`StockInPage`) | Inventory.View | Complete |
| `/customers/list` | `cms/src/app/customers/customer-list-page.ts` (`CustomerListPage`) | Customers.View | Complete |
| `/customers/create` | `cms/src/app/customers/customer-form-page.ts` (`CustomerFormPage`) | Customers.Create | Complete |
| `/customers/:id/edit` | `cms/src/app/customers/customer-form-page.ts` (`CustomerFormPage`) | Customers.Edit | Complete |
| `/customers/groups` | `cms/src/app/customers/customer-groups-page.ts` (`CustomerGroupsPage`) | Customers.View | Complete |
| `/discounts` | `cms/src/app/discounts/discount-list-page.ts` (`DiscountListPage`) | Discounts.View | Complete |
| `/discounts/create` | `cms/src/app/discounts/discount-form-page.ts` (`DiscountFormPage`) | Discounts.Create | Complete |
| `/discounts/:id/edit` | `cms/src/app/discounts/discount-form-page.ts` (`DiscountFormPage`) | Discounts.Edit | Complete |
| `/discounts/products` | `cms/src/app/discounts/discount-list-page.ts` (`DiscountListPage`) | Discounts.View | Complete |
| `/discounts/campaigns` | `cms/src/app/campaigns/campaign-list-page.ts` (`CampaignListPage`) | Campaigns.View | Complete |
| `/discounts/campaigns/create` | `cms/src/app/campaigns/campaign-form-page.ts` (`CampaignFormPage`) | Campaigns.Create | Complete |
| `/discounts/campaigns/:id/edit` | `cms/src/app/campaigns/campaign-form-page.ts` (`CampaignFormPage`) | Campaigns.Edit | Complete |
| `/payments/transactions` | `cms/src/app/payments/payment-list-page.ts` (`PaymentListPage`) | Payments.View | Complete |
| `/payments/successful` | `cms/src/app/payments/payment-list-page.ts` (`PaymentListPage`) | Payments.View | Complete |
| `/payments/failed` | `cms/src/app/payments/payment-list-page.ts` (`PaymentListPage`) | Payments.View | Complete |

**Route resolution notes:**
- Section items without their own page (e.g. Settings) fall through to `AdminPage` as a generic shell — they are menu placeholders, not implemented pages.
- `/inventory/stock` and `/inventory/stock-in` use lazy `loadComponent`; all customer routes and all ADMIN_MENU page routes use lazy `loadComponent`; remaining pages are eagerly imported.
- Wildcard `**` redirects to `/`.
- Section index routes (e.g. `/products`) redirect to the first child.

**Route guard:** `cms/src/app/access-control/guards/permission.guard.ts` — functional `CanActivateFn` that checks `route.data['permission']` against `PermissionService`; redirects to `/access-denied` on failure.

---

## 3. Implementation Status

| Feature | Status | Notes |
|---------|--------|-------|
| Dashboard with metrics | Complete | `AdminPage` computes total orders, net sales, active products, customers from mock services |
| Product list (search, filters, publish toggle, delete) | Complete | `ProductListPage` |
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
| Stock out | Not Implemented | Menu item + permission exist; no page |
| Stock history | Not Implemented | Menu item + permission exist; no page |
| Categories list | Complete | `CategoryListPage` at `/products/categories` |
| Categories form | Complete | `CategoryFormPage` at `/products/categories/add` and `/products/categories/:id/edit` |
| Brands list | Complete | `BrandListPage` at `/products/brands` |
| Brands form | Complete | `BrandFormPage` at `/products/brands/add` and `/products/brands/:id/edit` |
| Attributes list | Complete | `AttributeListPage` at `/products/attributes` |
| Attributes form | Complete | `AttributeFormPage` at `/products/attributes/add` and `/products/attributes/:id/edit` |
| Variants list | Complete | `VariantListPage` at `/products/variants` |
| Variants form | Complete | `VariantFormPage` at `/products/variants/add` and `/products/variants/:id/edit` |
| Customers list | Complete | `CustomerListPage` at `/customers/list` |
| Customers form | Complete | `CustomerFormPage` at `/customers/create` and `/customers/:id/edit` |
| Customer groups | Complete | `CustomerGroupsPage` at `/customers/groups` |
| Customer addresses | Complete | Managed inline in `CustomerFormPage` at `/customers/create` and `/customers/:id/edit`; separate addresses page removed |
| Discounts list (Coupons, scope=order) | Complete | `DiscountListPage` at `/discounts` |
| Discounts list (Product Discounts, scope=products|categories) | Complete | `DiscountListPage` at `/discounts/products` |
| Discounts form | Complete | `DiscountFormPage` at `/discounts/create` and `/discounts/:id/edit` |
| Campaigns list | Complete | `CampaignListPage` at `/discounts/campaigns` |
| Campaigns form | Complete | `CampaignFormPage` at `/discounts/campaigns/create` and `/discounts/campaigns/:id/edit` |
| Payments - Transactions list | Complete | `PaymentListPage` at `/payments/transactions` |
| Payments - Successful Payments list | Complete | `PaymentListPage` at `/payments/successful` |
| Payments - Failed Payments list | Complete | `PaymentListPage` at `/payments/failed` |
| Product Reviews | Not Implemented | Menu item only; no page |
| Shipping, Content, Reports, Settings | Not Implemented | Menu items only; no pages |

---

## 4. Purpose of Each Page (Implemented)

### Dashboard (`cms/src/app/pages/admin-page.ts`)
Store overview. Displays four metric cards (total orders, net sales, active products, customers) with icons and locale-formatted numbers. Metrics are derived from `OrdersService`, `ProductsService`, and `UsersService`.

### Product List (`cms/src/app/products/product-list-page.ts`)
Catalog management. Searchable and filterable table (category, brand, publication status) with pagination. Supports toggling publication status and deleting products. Opens a product details dialog.

### Add / Edit Product (`cms/src/app/products/add-product-page.ts`)
Product creation and editing form. Fields: name, SKU (with uniqueness validation), category, brand, type (physical/digital/service), descriptions, prices, inventory (quantity, minimum, warehouse, status), publication status, featured flag, main image + gallery. Image validation (type/size). Reuses `ProductsService`.

### Orders List (`cms/src/app/orders/orders-list-page.ts`)
Order management. Searchable and filterable table (status, payment status) with pagination. Each row shows order number, customer name, customer phone number, date, items, total, payment status, and order status. Supports updating order status and deleting orders. Opens an order details dialog showing items, subtotal, shipping, total, and shipping address. Orders are linked to customers via `customerId`.

### Order Form (`cms/src/app/orders/order-form-page.ts`)
Order creation and editing. Reactive form with a required customer selector linking to an existing customer via `customerId`. Selecting a customer auto-fills `customerName`, `email`, and `phoneNumber` (editable as order-time snapshots). Includes order items (product + quantity, dynamic line items), totals (subtotal + shipping), currency, status, payment status, and notes. Navigates back to orders list on save. Does not create or edit customer records.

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
Receive new stock. Form: product selection (only inventory-tracked products), quantity (required, min 1), unit cost (optional), reference number (optional), notes (optional). On submit, records a transaction and increases the product's inventory quantity via `StockInService` → `ProductsService`. Shows a transaction history table.

### Payments (`cms/src/app/payments/payment-list-page.ts`)
Payment transaction management. Three filtered views reuse a single `PaymentListPage` component:
- `/payments/transactions` — all transactions
- `/payments/successful` — paid transactions only
- `/payments/failed` — failed transactions only

Each view supports search, status/method/gateway filters, pagination, and a transaction details dialog showing order, customer, gateway response, and failure reason where applicable.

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
| `cms/src/app/products/add-product-page.ts` + `add-product-page.html` | Product create/edit form |
| `cms/src/app/categories/category-list-page.ts` + `category-list-page.html` | Category list with search, edit, delete |
| `cms/src/app/categories/category-form-page.ts` + `category-form-page.html` | Category create/edit form |
| `cms/src/app/brands/brand-list-page.ts` + `brand-list-page.html` | Brand list with search, status filter, view details dialog |
| `cms/src/app/brands/brand-form-page.ts` + `brand-form-page.html` | Brand create/edit form |
| `cms/src/app/attributes/attribute-list-page.ts` + `attribute-list-page.html` | Attribute list with search, type/values/product count columns, view details dialog |
| `cms/src/app/attributes/attribute-form-page.ts` + `attribute-form-page.html` | Attribute create/edit form |
| `cms/src/app/variants/variant-list-page.ts` + `variant-list-page.html` | Variant list with search, SKU/product/attributes/price/stock/status columns, view details dialog |
| `cms/src/app/variants/variant-form-page.ts` + `variant-form-page.html` | Variant create/edit form |
| `cms/src/app/orders/orders-list-page.ts` + `orders-list-page.html` | Orders list |
| `cms/src/app/orders/order-form-page.ts` + `order-form-page.html` | Order create/edit form |
| `cms/src/app/access-control/users/pages/users-list-page.ts` + `users-list-page.html` | Users list |
| `cms/src/app/access-control/roles/pages/roles-list-page.ts` + `roles-list-page.html` | Roles list |
| `cms/src/app/inventory/stock-overview-page.ts` + `stock-overview-page.html` | Stock overview |
| `cms/src/app/inventory/stock-in-page.ts` + `stock-in-page.html` | Stock in form + transactions |
| `cms/src/app/payments/payment-list-page.ts` + `payment-list-page.html` | Payment transactions list (all/successful/failed) with details dialog |
| `cms/src/app/access-control/shared/components/toast-host.ts` | Toast notification host |

#### CMS List Page Design System (global via `src/styles.css`)
Shared patterns extracted from list pages to reduce per-component CSS bundle size:

| Class | Purpose |
|-------|---------|
| `cms-empty-state` + `cms-empty-icon` | Empty state container and icon |
| `cms-details-backdrop` + `cms-details-dialog` | Details dialog overlay and panel |
| `cms-icon-action` + `cms-danger-action` | Icon button and danger variant hover |
| `cms-pagination-bar` + `cms-pagination-controls` | Pagination bar and controls |

These are used by product-list-page, users-list-page, and other list pages. Component CSS files only contain page-specific overrides.

### Styles (co-located CSS per page)
- `admin-page.css`, `stock-overview-page.css`, `stock-in-page.css`, `order-form-page.css`, `product-list-page.css`, `add-product-page.css`, `category-list-page.css`, `category-form-page.css`, `brand-list-page.css`, `brand-form-page.css`, `attribute-list-page.css`, `attribute-form-page.css`, `variant-list-page.css`, `variant-form-page.css`, `discount-list-page.css`, `campaign-list-page.css`, `payment-list-page.css`, `admin-sidebar.css`, `toast-host.css`

#### CSS Bundle Budgets (`angular.json`)
- **Initial bundle:** 500 kB warning / 1 MB error — production build must stay under 1 MB
- **Per-component style:** 4 kB warning / 8 kB error — each component CSS file must stay under 4 kB
- Shared styles live in `src/styles.css` and are not subject to the per-component budget

#### CMS Form Design System (global via `src/styles.css`)

- **Colors:** `--cms-text` (#23332a), `--cms-text-muted` (#7d8981), `--cms-text-control` (#26382c), `--cms-text-heading` (#1d2b24), `--cms-primary` (#1e5636), `--cms-border` (#dfe6e0), `--cms-error-text` (#bb4f43), `--cms-success-text` (#28603b)
- **Typography:** `clamp(24px, 2.7vw, 31px)` h1, 11px labels, 9px errors, 10px buttons
- **Sizing:** 39px control height, 37px button height, 4px/6px border radius, 64px actions height

**Reusable classes:**
| Class | Purpose |
|-------|---------|
| `cms-form-page` | Page shell (max-width, centered, padding) |
| `cms-page-heading` | Page title + description row |
| `cms-form-layout` | Two-column grid (main + side column) |
| `cms-form-section` | Card section with border/shadow |
| `cms-section-heading` | Section title with icon |
| `cms-fields-grid` | 2-column field grid (1 column on mobile) |
| `cms-field` | Individual field (label + control) |
| `cms-field.full-width` | Full-width field |
| `cms-field-error` | Error message text |
| `cms-form-actions` | Sticky save/cancel footer |
| `cms-save-button` / `cms-cancel-button` / `cms-draft-button` | Action buttons |
| `cms-select-wrap` | Select with chevron icon |
| `cms-input-with-unit` | Input with unit suffix (price fields) |
| `cms-toggle-row` | Checkbox styled as toggle switch |
| `cms-success-notice` | Success alert banner |
| `cms-breadcrumbs` | Breadcrumb navigation |
| `cms-multi-select-*` | Multi-select checkbox rows |
| `cms-attribute-field` | Full-width attribute field |

**Responsive:** 2-column grid → 1 column at 820px; mobile padding/heading adjustments at 560px. RTL support via `[attr.dir]` on page templates.

Test-queried class names (`.global-actions`, `.field-error`, `.success-notice`) are preserved alongside shared classes to avoid breaking existing test selectors.

### Sidebar Layout (`admin-sidebar` + `app.css`)
The sidebar uses a CSS Grid two-column layout in `app.css`:
- `.admin-layout` — `display: grid` with `grid-template-columns: var(--rail-width) minmax(0, 1fr)` and `min-height: 100dvh`. Expands naturally when page content exceeds viewport height.
- `.content-area` — `min-height: 100dvh`, fills the second grid column. Grows with router outlet content.
- `.sidebar` — `height: 100%` (set in `admin-sidebar.css`), fills the grid row. Extends to the full content height so the background covers the entire page while scrolling.
- Short pages: `min-height: 100dvh` on both `.admin-layout` and `.content-area` ensures the layout is at least viewport height.
- Collapsed sidebar: `--rail-width` changes from `278px` to `78px` via `.sidebar-is-collapsed` class; height behavior unchanged.
- Mobile (`max-width: 820px`): `.admin-layout` switches to `display: block`; sidebar becomes a fixed-position drawer overlay with `height: 100dvh`. Unaffected by the base `height: 100%` change.
- RTL/LTR: handled via `[attr.dir]` on `.admin-layout` and `.sidebar`; no layout changes needed.
- No nested scrollbars: sidebar uses `overflow: visible` with internal `menu-list` using `overflow-y: auto`.

**Files:**
- `cms/src/app/app.css` — `.admin-layout`, `.content-area`, `.topbar` grid layout
- `cms/src/app/navigation/admin-sidebar.css` — `.sidebar`, `:host`, collapsed/mobile/RTV overrides
- `cms/src/app/navigation/admin-sidebar.html` — sidebar markup (header, workspace switcher, menu list, footer)
- `cms/src/app/navigation/admin-sidebar.ts` — sidebar component logic (collapse toggle, mobile open, section expansion)

### Services
| File | Responsibility |
|------|----------------|
| `cms/src/app/admin-language.service.ts` | Language (`en`/`fa`/`de`/`ar`), direction (`ltr`/`rtl`), shell copy text |
| `cms/src/app/products/products.service.ts` | Product CRUD + signal state (`MOCK_PRODUCTS`) |
| `cms/src/app/orders/orders.service.ts` | Order CRUD + signal state (`MOCK_ORDERS`) |
| `cms/src/app/access-control/services/users.service.ts` | User CRUD + computed users from records + roles |
| `cms/src/app/access-control/services/roles.service.ts` | Role CRUD + signal state (`MOCK_ROLES`) |
| `cms/src/app/inventory/stock-in.service.ts` | Stock-in transaction recording + product stock increase |
| `cms/src/app/categories/categories.service.ts` | Category CRUD + signal state seeded from `PRODUCT_CATEGORIES` |
| `cms/src/app/brands/brands.service.ts` | Brand CRUD + signal state seeded from `PRODUCT_BRANDS`, with deletion protection when products reference the brand |
| `cms/src/app/attributes/attributes.service.ts` | Attribute CRUD + signal state seeded from `PRODUCT_ATTRIBUTES`, with value management and deletion protection when products reference the attribute |
| `cms/src/app/access-control/services/notification.service.ts` | Toast notifications (success/error/info) |
| `cms/src/app/access-control/services/permission.service.ts` | Permission checks from mock user's roles |
| `cms/src/app/payments/payments.service.ts` | Payment transaction CRUD + signal state (`MOCK_TRANSACTIONS`), computed successful/failed/pending views |

### Models
| File | Contents |
|------|----------|
| `cms/src/app/products/product.models.ts` | `Product`, `ProductInventory`, `Category`, `Brand`, `Attribute`, `AttributeValue`, `Warehouse`, `ProductDraft`, `CategoryDraft`, `AttributeDraft`, `ProductType`, `StockStatus`, `PublicationStatus`, `CurrencyCode`, `AttributeType` |
| `cms/src/app/orders/order.models.ts` | `Order`, `OrderItem`, `OrderDraft`, `OrderStatus`, `PaymentStatus` |
| `cms/src/app/access-control/models/access-control.models.ts` | `User`, `UserRecord`, `UserDraft`, `Role`, `Permission`, `RoleDraft`, `LocalizedText` |
| `cms/src/app/inventory/inventory.models.ts` | `StockOverviewRow`, `StockOverviewStatus`, `StockInTransaction` |
| `cms/src/app/payments/payment.models.ts` | `Payment`, `PaymentDraft`, `PaymentStatus`, `PaymentMethod`, `PaymentGateway` |
| `cms/src/app/navigation/admin-menu.config.ts` | `AdminLanguage`, `LocalizedLabel`, `AdminMenuItem`, `ADMIN_MENU` |

### Mock Data
| File | Contents |
|------|----------|
| `cms/src/app/products/product-mock-data.ts` | `MOCK_PRODUCTS` (8 products), `PRODUCT_CATEGORIES`, `PRODUCT_BRANDS`, `PRODUCT_WAREHOUSES`, `EXISTING_PRODUCT_SKUS` |
| `cms/src/app/orders/order-mock-data.ts` | `MOCK_ORDERS` (8 orders, seeded from products) |
| `cms/src/app/access-control/mock-data/users.mock.ts` | `MOCK_USER_RECORDS` (8 users) |
| `cms/src/app/access-control/mock-data/roles.mock.ts` | `MOCK_ROLES` (8 roles with permissions) |
| `cms/src/app/access-control/mock-data/permissions.mock.ts` | `MOCK_PERMISSIONS` (module.action IDs) |
| `cms/src/app/access-control/mock-data/session.mock.ts` | `MOCK_AUTHENTICATED_USER_ID = 'user-001'` |
| `cms/src/app/payments/payment-mock-data.ts` | `MOCK_TRANSACTIONS` (10 transactions across paid/pending/failed/refunded, multiple gateways/methods/currencies) |

### Copy / Localization
| File | Key Type |
|------|----------|
| `cms/src/app/admin-language.service.ts` | `ShellCopyKey` (shell UI; includes `ar:` block + `arabicOption`) |
| `cms/src/app/inventory/inventory-overview.copy.ts` | `InventoryCopyKey` |
| `cms/src/app/orders/orders-page.copy.ts` | `OrdersCopyKey` |
| `cms/src/app/products/product-list.copy.ts` | `ProductListCopyKey` |
| `cms/src/app/products/product-page.copy.ts` | `ProductPageCopyKey` |
| `cms/src/app/access-control/i18n/access-control.copy.ts` | `AccessCopyKey` + `localizedPermissionLabel()`, `localizedRoleName()`, `localizedRoleDescription()` |
| `cms/src/app/payments/payments.copy.ts` | `PaymentsCopyKey` |

### Tests
- `cms/src/app/app.spec.ts` — shell navigation, language switching, product catalog, users/roles routing, orders, stock overview route
- `cms/src/app/inventory/stock-overview-page.spec.ts` — metrics, search/filter, stock status, minimum stock column, category reactivity
- `cms/src/app/inventory/stock-in-page.spec.ts` — trackable products, validation, transaction recording + stock increase, success/error notifications
- `cms/src/app/products/product-list-page.spec.ts` — category filter options populated from CategoriesService, category names per product row, reactive category updates, shared CategoriesService instance
- `cms/src/app/products/add-product-page.spec.ts` — form validation, SKU uniqueness, image handling, category reactivity
- `cms/src/app/categories/categories.service.spec.ts` — CRUD lifecycle, duplicate name detection, deletion protection, signal reactivity
- `cms/src/app/categories/category-list-page.spec.ts` — category rows from service, localized name display, product count, search filtering across en/fa/de, reactive updates, single source of truth
- `cms/src/app/categories/category-form-page.spec.ts` — invalid required fields in create mode, duplicate name rejection, new category creation, form pre-population in edit mode
- `cms/src/app/brands/brands.service.spec.ts` — CRUD lifecycle, duplicate name detection, deletion protection, active/inactive filtering, status toggle, signal reactivity
- `cms/src/app/brands/brand-list-page.spec.ts` — brand rows from service, localized name display, product count, status pills, search filtering across en/fa/de, status filter, reactive updates, single source of truth, View Details dialog
- `cms/src/app/brands/brand-form-page.spec.ts` — invalid required fields in create mode, duplicate name rejection, new brand creation + success notification, form pre-population in edit mode, inactive brand creation
- `cms/src/app/attributes/attributes.service.spec.ts` — CRUD lifecycle, duplicate name detection, deletion protection, active/inactive filtering, status toggle, signal reactivity, value add/update/delete, duplicate value detection
- `cms/src/app/attributes/attribute-list-page.spec.ts` — attribute rows from service, localized name display, type/values/product count, status pills, search filtering across en/fa/de, reactive updates, single source of truth, View Details dialog
- `cms/src/app/attributes/attribute-form-page.spec.ts` — invalid required fields in create mode, duplicate name rejection, new attribute creation + success notification, form pre-population in edit mode, add/delete attribute values
- `cms/src/app/discounts/discounts.service.spec.ts` — CRUD lifecycle, duplicate code detection, signal reactivity
- `cms/src/app/campaigns/campaigns.service.spec.ts` — CRUD lifecycle, signal reactivity

---

## 6. Services, Models, and Responsibilities

### ProductsService (`products/products.service.ts`)
Holds `MOCK_PRODUCTS` in a writable `signal`, exposed as read-only `products`. Provides `getById`, `create`, `update`, `delete`, `skuExists`, `setPublicationStatus`. Used by Product List, Add Product, Order Form, Stock Overview, and Stock In.

### OrdersService (`orders/orders.service.ts`)
Holds `MOCK_ORDERS` in a writable `signal`, exposed as read-only `orders`. Provides `getById`, `create` (auto-generates order number), `update`, `setStatus`, `delete`. Used by Orders List, Order Form, and Dashboard (metrics).

### UsersService (`access-control/services/users.service.ts`)
Holds `MOCK_USER_RECords` in a signal; `users` is a `computed()` that resolves each record's `roleIds` into full `Role` objects via `RolesService`. Provides `getById`, `create`, `update`, `setActive`, `delete`, `removeRoleAssignments`. Used by Users List, Dashboard (customer count), and PermissionService.

### RolesService (`access-control/services/roles.service.ts`)
Holds `MOCK_ROLES` in a writable `signal`, exposed as read-only `roles`. Provides `getById`, `create`, `update`, `delete` (blocks system roles). Used by Roles List and UsersService.

### StockInService (`inventory/stock-in.service.ts`)
Holds stock-in transactions in a signal. `record(input)` validates that the product exists and has inventory, creates a `StockInTransaction`, increases `product.inventory.quantity` via `ProductsService.update()`, and prepends the transaction to the list. Used by Stock In page.

### CategoriesService (`categories/categories.service.ts`)
Holds categories in a writable `signal`, exposed as read-only `categories`. Seeded from `PRODUCT_CATEGORIES`. Provides `getById`, `create`, `update`, `delete`, `nameExists`. `delete` blocks removal when any product references the category through `categoryId`. `nameExists` checks duplicates using trimmed, case-insensitive comparison across all localized name values. Used by Product List, Add Product, Stock Overview, Category List, and Category Form pages as the single source of truth for category data.

### AttributesService (`attributes/attributes.service.ts`)
Holds attributes in a writable `signal`, exposed as read-only `attributes`. Seeded from `PRODUCT_ATTRIBUTES`. Provides `getById`, `create`, `update`, `delete`, `nameExists`, `setActive`, `activeAttributes`, `inactiveAttributes`. `delete` blocks removal when any product references the attribute through `product.attributes`. `nameExists` checks duplicates using trimmed, case-insensitive comparison across all localized name values. Provides value management (`addValue`, `updateValue`, `deleteValue`, `valueExists`) with duplicate value prevention per attribute. Used by Attribute List, Attribute Form, and Add Product pages as the single source of truth for attribute data.

### NotificationService (`access-control/services/notification.service.ts`)
Single toast slot held in a `signal`. `success()` / `error()` / `info()` set the current message; `dismiss()` clears it. Used by all form pages.

### PermissionService (`access-control/services/permission.service.ts`)
Reads the mock authenticated user (`user-001` by default) via `UsersService`, computes `grantedPermissionIds` as a `computed()` set. Provides `hasPermission`, `hasAnyPermission`, `hasAllPermissions`, `setMockUser`. Used by the route guard, `HasPermissionDirective`, and sidebar filtering.

### Models
- **Product** — catalog item with `inventory: ProductInventory | null` (null for digital/service), `publicationStatus`, prices, category/brand/warehouse IDs, optional `attributes` map (attributeId → value or values).
- **Order** — order with items, status/payment status, totals, currency, shipping address.
- **User / UserRecord** — account with `roleIds`; `User` resolves roles via `RolesService`.
- **Role / Permission** — RBAC: roles hold `Permission[]`; permissions are `module.action` IDs.
- **StockOverviewRow** — product + derived available stock + status for the overview table.
- **StockInTransaction** — recorded stock-in event with product, quantity, unit cost, reference, notes, timestamp.
- **Attribute** — product attribute with localized `name`, `type` (text/select/multi-select), `values` (localized value names), and `isActive` flag.
- **AttributeValue** — localized value for an attribute (e.g. Color → Red/Blue/Black).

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
Angular modern control flow (`@if`, `@for`, `@switch`) is used throughout. All pages bind `[attr.dir]="i18n.direction()"` for RTL. Number/date formatting uses `Intl.NumberFormat` / `Intl.DateTimeFormat` with locale maps (`en-US`, `fa-IR`, `de-DE`).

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

## 9. Localization (fa/en/de) and RTL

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
const arabic: Record<XxxCopyKey, string> = { ... };
export const XXX_COPY: Record<AdminLanguage, Record<XxxCopyKey, string>> = { en: english, fa: persian, de: german, ar: arabic };
export function xxxText(language, key) { return XXX_COPY[language][key]; }
```

Copy files:
- Shell UI: `admin-language.service.ts` (`ShellCopyKey`) — includes `ar:` block + `arabicOption` ShellCopyKey
- Inventory: `inventory/inventory-overview.copy.ts` (`InventoryCopyKey`)
- Orders: `orders/orders-page.copy.ts` (`OrdersCopyKey`)
- Products: `products/product-list.copy.ts`, `products/product-page.copy.ts`
- Categories: `categories/categories.copy.ts` (`CategoriesCopyKey`)
- Brands: `brands/brands.copy.ts` (`BrandsCopyKey`)
- Attributes: `attributes/attributes.copy.ts` (`AttributesCopyKey`)
- Access control: `access-control/i18n/access-control.copy.ts` (`AccessCopyKey`)
- Discounts: `discounts/discounts.copy.ts` (`DiscountsCopyKey`)
- Campaigns: `campaigns/campaigns.copy.ts` (`CampaignsCopyKey`)
- Payments: `payments/payments.copy.ts` (`PaymentsCopyKey`)

### Inline localized data
`product-mock-data.ts` localizes category/brand/warehouse names inline:
```ts
{ id: 'electronics', name: { en: 'Mobile & accessories', fa: 'موبایل و لوازم جانبی', de: 'Mobilgeräte & Zubehör' } }
```

### RTL
- Every page template binds `[attr.dir]="i18n.direction()"`.
- Persian (`fa`) and Arabic (`ar`) switch the whole page to `dir="rtl"`; numeric inputs use `dir="ltr"`.
- Number formatting: `en-US`, `fa-IR`, `de-DE`, `ar-SA` via `Intl.NumberFormat`.
- Date formatting: `en-US`, `fa-IR`, `de-DE`, `ar-SA` via `Intl.DateTimeFormat`.
- The admin sidebar computes `isRtl` from the language input.

### Access control permission labels
`access-control.copy.ts` provides `localizedPermissionLabel()` and `localizedRoleName()`/`localizedRoleDescription()` for displaying permissions and roles in the user's language, with German using `Module: Action` order and others (including Arabic) using `Action Module`.

---

## How Features Work Together (Component → Service → Model)

**Dashboard:** `AdminPage` injects `OrdersService`, `ProductsService`, `UsersService`. It exposes `computed()` metrics (`totalOrders`, `netSales`, `activeProducts`, `customers`) that read from each service's read-only signal. The template iterates `metrics()` and renders locale-formatted values.

**Product List → Product:** `ProductListPage` reads `productsService.products` (signal), applies search/category/brand/status filters via `computed()`, paginates, and calls `productsService.setPublicationStatus()` / `delete()` on user actions. Products come from `MOCK_PRODUCTS` via `ProductsService`.

**Stock In → Stock Overview:** `StockInPage` form submits to `StockInService.record()`, which reads the product from `ProductsService`, validates inventory exists, creates a `StockInTransaction`, then calls `productsService.update()` to increment `inventory.quantity`. Because `StockOverviewPage` reads the same `productsService.products` signal, the stock increase is immediately reflected in summary cards and the stock table.

**Orders → Products:** `OrderFormPage` creates an `Order` whose items snapshot `productName`, `sku`, and `unitPrice` (from `salePrice ?? regularPrice`) from `MOCK_PRODUCTS` via `OrdersService.create()`. The order is independent of subsequent product stock changes.

**Access control:** `PermissionService` reads `UsersService.users()` (computed from `MOCK_USER_RECORDS` + `MOCK_ROLES`) and builds a `grantedPermissionIds` set. The `permissionGuard` and `HasPermissionDirective` consult this set to gate routes and UI elements. The sidebar filters menu items the same way.

**Attributes → Product:** `AddProductPage` injects `AttributesService` and exposes `activeAttributes()` (read-only signal) and `attributeValues()` (writable signal). Each active attribute renders a type-appropriate input (text input for `text`, select for `select`, checkboxes for `multi-select`). On save, `attributeValues()` is merged into the product draft as the `attributes` map (attributeId → value or values[]). When editing an existing product, stored `product.attributes` values are loaded into `attributeValues()`. Attribute deletion is blocked when any product references the attribute ID in its `attributes` map.
