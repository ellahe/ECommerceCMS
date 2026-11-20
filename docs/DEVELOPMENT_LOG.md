
## 2026-11-02 - Frontend Architecture Investigation

### Investigated
- Angular 21 Standalone architecture
- Application bootstrap and configuration
- Centralized routing
- Permission-based route guards
- ProductsService
- OrdersService
- PermissionService

### Confirmed
- Products use MOCK_PRODUCTS.
- Orders use MOCK_ORDERS.
- Access control uses mock session data.
- Angular Signals manage in-memory state.
- CRUD operations are not connected to backend APIs.
- Login is not connected to backend authentication.
- Permission checks currently run on the frontend.

## 2026-11-17 - Stock In Feature and Project Documentation

### Implemented
- `StockInService` — `record(input)` validates product inventory, records a `StockInTransaction`, and increases product stock via `ProductsService.update()`.
- `StockInPage` — standalone Angular 21 component with reactive form (productId, quantity, unitCost, reference, notes), validation, transaction history table, empty state, and RTL support.
- `stock-in` route wired in `app.routes.ts` with lazy `loadComponent`.
- `stock-in-page.spec.ts` — 5 tests covering trackable products, validation, recording + stock increment, success reset, and error on no-inventory product.
- `docs/PROJECT_GUIDE.md` — full project documentation covering sidebar menus, routes, page components, services, models, Angular 21 architecture, Signals, mock data, localization, and RTL.

## 2026-11-17 - Stock Out Feature

### Implemented
- `StockOutService` — `record(input)` validates product inventory and available quantity, records a `StockOutTransaction`, and decreases product stock via `ProductsService.update()`. Prevents stock from going negative.
- `StockOutPage` — standalone Angular 21 component with reactive form (productId, quantity, reference, notes), validation (required, min 1, max available stock), transaction history table, empty state, and RTL support.
- `stock-out` route wired in `app.routes.ts` with lazy `loadComponent`, connected to Inventory > Stock Out menu.
- `stock-out-page.spec.ts` — 6 tests covering trackable products, validation, negative-stock prevention, recording + stock decrement, success reset, and error on no-inventory product.
- `inventory-overview.copy.ts` — added stockOut* copy keys for en/fa/de.
- `inventory.models.ts` — added `StockOutTransaction` and `StockOutRecordInput` interfaces.

### Verified
- `tsc --noEmit` passes clean.
- `ng build` succeeds.
- `ng test --watch=false` — 10 test files, 44 tests all passing.

## 2026-11-17 - Stock Status Workflow (Draft/Pending/Rejected/Approved)

### Implemented
- `inventory.models.ts` — added `TransactionStatus` type (`draft` | `pending` | `rejected` | `approved`), `status` and `approvedAt` fields on `StockInTransaction` and `StockOutTransaction`, `EditableTransactionStatus` type.
- `StockInService` — `record()` creates draft transactions without stock changes; `edit()` updates draft/pending/rejected transactions; `approve()` increases stock and locks transaction; `reject()` and `submitForApproval()` / `reopen()` manage status transitions; prevents duplicate stock approval; `canEdit()` returns false for approved.
- `StockOutService` — same workflow; `approve()` decreases stock and validates quantity doesn't exceed available stock.
- `StockInPage` / `StockOutPage` — edit transaction form, status action buttons (Approve/Reject/Submit/Reopen), status filter chips, approved transactions locked with lock hint, `transactionEditLocked` message.
- `inventory-overview.copy.ts` — added status labels, action labels, filter labels, locked message for en/fa/de.
- `stock-in.service.spec.ts` / `stock-out.service.spec.ts` — service-level tests for all status transitions, stock calculations, double-approval prevention.
- `stock-in-page.spec.ts` / `stock-out-page.spec.ts` — page-level tests for edit, approve, reject, submit, reopen, lock behavior, status filtering.

### Verified
- `tsc --noEmit` passes clean.
- `ng build` succeeds.
- `ng test --watch=false` — 12 test files, 99 tests all passing.

## 2026-11-17 - Stock History Page

### Implemented
- `StockHistoryPage` — standalone Angular 21 component combining Stock In and Stock Out transactions in one unified history table.
- Columns: Transaction ID, Date, Product, SKU, Type (Stock In/Stock Out), Quantity, Reference, Status.
- Filters: transaction type, status (Draft/Pending/Rejected/Approved), product, date range, search (product name/SKU/reference).
- Pagination (15 per page) with first/prev/next/last controls.
- Summary cards: total transactions, pending count, approved count.
- Approved transactions highlighted with distinct row background and status badge.
- Reads from `StockInService` and `StockOutService` (no data duplication); reflects edits and status changes in real time via Signals.
- `stock-history` route wired in `app.routes.ts` with lazy `loadComponent`, connected to Inventory > Stock History menu (`/inventory/history`).
- `stock-history-page.spec.ts` — 19 tests covering transaction combining, type filtering, status filtering, product filtering, search, date range, sorting, pagination, status badges, filter clearing, summary counts, Stock In/Out visibility, all-status visibility, edit/status-change reflection.
- `inventory-overview.copy.ts` — added stockHistory*, filter*, search*, summary*, pagination* copy keys for en/fa/de.
- Fixed `productOptions` computed comparing product name to product ID (now uses `productId`).

### Root Cause Fix (Routing)
- `stockHistory` was listed in `routePathById` (`admin-menu.config.ts`) with `routePath: '/inventory/stock-history'`. In `app.routes.ts:59`, `pageRoute` is only called for children where `!child.routePath`, so `stockHistory` was filtered out and **never registered as a route**. Navigating to `/inventory/stock-history` fell through to the wildcard `{ path: '**', redirectTo: '' }`, which redirected to the Dashboard.
- Removed `stockHistory` from `routePathById`. Now `stockHistory` has no `routePath`, so it passes the `!child.routePath` filter and `pageRoute` registers it at `/inventory/history` loading `StockHistoryPage` (consistent with `stockIn` → `/inventory/stock-in` and `stockOut` → `/inventory/stock-out`).
- Sidebar `itemPath()` now uses `/${item.path}` = `/inventory/history` for the Stock History link, matching the registered route.

### Verified
- `tsc --noEmit` passes clean.
- `ng build` succeeds.
- `ng test --watch=false` — 13 test files, 118 tests all passing.

## 2026-11-17 - Inventory Form Layout Improvements

### Implemented
- `stock-in-page.css` — changed form fields grid from 2-column to 3-column at desktop (`repeat(3, minmax(0, 1fr))`), 2-column at tablet (`max-width: 900px`), single column at mobile (`max-width: 620px`). Notes field remains full-width across all breakpoints.
- `stock-out-page.css` — same grid changes as Stock In page.
- `stock-overview-page.css` — no changes needed; filter bar already uses horizontal flex layout at desktop with responsive wrap on mobile.

### Layout behavior
- Desktop (≥901px): Product, Quantity, Unit Cost / Reference side by side; Notes full width below.
- Tablet (≤900px): Product, Quantity / Unit Cost, Reference side by side; Notes full width below.
- Mobile (≤620px): Each field on its own row; Notes full width.
- Labels remain above inputs; consistent input heights and spacing; RTL preserved via `[attr.dir]`.

### Verified
- `tsc --noEmit` passes clean.
- `ng build` succeeds.
- `ng test --watch=false` — 13 test files, 118 tests all passing.
- Verified `allTransactions` computed correctly reads both `StockInService.stockInTransactions` and `StockOutService.stockOutTransactions` signals reactively — newly created, edited, and status-changed transactions appear immediately in Stock History.

### Verified
- `tsc --noEmit` passes clean.
- `ng build` succeeds.
- `ng test --watch=false` — 13 test files, 118 tests all passing.
