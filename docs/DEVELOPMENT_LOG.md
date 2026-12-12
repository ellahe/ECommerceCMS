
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

## 2026-12-11 - Product Reviews Module

### Implemented
- Completed the existing Product Reviews module without recreating it; preserved the in-progress route and component files.
- product-review.models.ts - added customerId and ProductReviewRatingFilter; moderation status remains separate from any publication state.
- product-reviews.mock.ts - aligned review product IDs/names and customer IDs/names with the existing Products and Customers mock modules; fixed the invalid product-009 reference and mixed-language product name.
- ProductReviewListPage - review list now shows product, customer, rating, comment, date, and moderation status; added search across localized product names, customer, title, and comment; added status and rating filters, pagination, empty/no-result states, clear-filters behavior, and the review details dialog.
- Approve/reject actions use the shared ConfirmDialog, NotificationService, and HasPermissionDirective (Products.Edit).
- product-reviews.copy.ts - added rating-filter copy for English, Persian, German, and Arabic. Persian and Arabic render RTL; English and German render LTR.
- product-review-list-page.css - reuses shared CMS classes (cms-form-page, cms-page-heading, cms-breadcrumbs, cms-details-*, cms-icon-action, cms-pagination-*, cms-empty-state) and design tokens.
- app.routes.ts already lazy-loads /products/reviews; navigation remains under Products > Product Reviews with Products.View.
- Tests: expanded page tests for rendering, search, status/rating filters, pagination, filter clearing, moderation flows, details, permissions, and four-language direction; added service reference-integrity tests and an app route test. Fixed a pre-existing product-list test selector that used .danger-action instead of .cms-danger-action.

### Verified
- `ng build` succeeds (existing CSS budget warnings only).
- `ng test --watch=false` - 34 test files, 307 tests all passing.

## 2026-12-11 - Shipping Methods Module

### Implemented
- Added a new mock-only Shipping Methods module under `frontend/cms/src/app/shipping/`.
- `shipping-method.models.ts` - `ShippingMethod`, `ShippingMethodDraft`, and `ShippingMethodStatusFilter` types; methods use plain name/description/delivery-time strings and a numeric cost.
- `shipping-methods.mock.ts` - eight seeded methods covering active/inactive states, free shipping, same-day, express, economy, international, weekend, and drone delivery.
- `ShippingMethodsService` - signal-based in-memory CRUD (`getById`, `create`, `update`, `delete`, `setActive`, `nameExists`) plus computed active/inactive lists, matching the existing Brands/Discounts service pattern.
- `ShippingMethodsListPage` - search across name, description, and delivery time; enabled/disabled filter; clear-filters; pagination; empty and no-result states; localized cost formatting; status toggle; shared `ConfirmDialog` delete flow; success notifications.
- `ShippingMethodFormPage` - Reactive Forms create/edit page with required name and delivery time, optional description, non-negative cost, active toggle, trimmed values, duplicate-name validation, edit pre-population, and redirect for unknown IDs.
- `shipping-methods.copy.ts` - English, Persian, German, and Arabic copy. Persian and Arabic render RTL; English and German render LTR.
- Reused shared CMS classes and tokens (`cms-form-page`, `cms-page-heading`, `cms-form-section`, `cms-field`, `cms-toggle-row`, `cms-form-actions`, `cms-empty-state`, `cms-icon-action`, `cms-pagination-*`).
- Routing: the existing Shipping > Shipping Methods menu entry now lazy-loads the list at `/shipping/methods`; `/shipping/methods/create` and `/shipping/methods/:id/edit` are guarded by `Shipping.Manage`. List access remains protected by the existing `Shipping.View` permission. Shipments and Order Tracking keep their existing generic fallback routes.
- Actions are hidden with the existing `HasPermissionDirective` when the user lacks `Shipping.Manage`.
- Tests: added service, list page, and form page specs covering CRUD, validation, search/filtering, pagination, status toggle, delete confirmation, permissions, and four-language direction; added app-level route tests for menu navigation, direct URL access, and unauthorized access.

### Verified
- `npx ng build` succeeds (existing unrelated CSS budget warnings only).
- `npx ng test --watch=false` - 37 test files, 332 tests all passing.

## 2026-12-11 - Shipments Module

### Implemented
- Added a new mock-only Shipments module under `frontend/cms/src/app/shipping/`.
- `shipment.models.ts` - `Shipment`, `ShipmentDraft`, `ShipmentStatus` (`pending`, `processing`, `shipped`, `delivered`, `failed`, `cancelled`), `ShipmentStatusFilter`, and the `SHIPMENT_STATUSES` list. Shipments reference existing orders (`orderId`) and shipping methods (`shippingMethodId`) by ID.
- `shipments.mock.ts` - seven seeded shipments linked to the existing `MOCK_ORDERS` and `MOCK_SHIPPING_METHODS`, covering every status and several carriers.
- `ShipmentsService` - signal-based in-memory CRUD (`getById`, `create`, `update`, `setStatus`) with order/method existence checks, duplicate-order protection, generated `SHP-*` numbers, denormalized order/customer/method names, and status-transition validation.
- `ShipmentsListPage` - search across shipment number, order number, customer name, carrier, and tracking number; status and shipping method filters; clear-filters; pagination; empty and no-result states; details dialog; inline status workflow; create/edit actions.
- `ShipmentFormPage` - Reactive Forms create/edit page with existing-order and existing-method selects, carrier and tracking number fields, shipment and estimated delivery dates, status, trimmed values, reference validation, duplicate-order protection, edit pre-population, and redirect for unknown IDs.
- `shipments.copy.ts` - English, Persian, German, and Arabic copy. Persian and Arabic render RTL; English and German render LTR.
- Reused shared CMS classes and tokens (`cms-form-page`, `cms-page-heading`, `cms-breadcrumbs`, `cms-form-section`, `cms-field`, `cms-form-actions`, `cms-empty-state`, `cms-icon-action`, `cms-details-*`, `cms-pagination-*`).
- Routing: the existing Shipping > Shipments menu entry now lazy-loads the list at `/shipping/shipments`; `/shipping/shipments/create` and `/shipping/shipments/:id/edit` are guarded by `Shipping.Manage`. List access remains protected by the existing `Shipping.View` permission. Order Tracking keeps its existing generic fallback route.
- Actions are hidden with the existing `HasPermissionDirective` when the user lacks `Shipping.Manage`.
- Tests: added service, list page, and form page specs covering seeding, reference validation, duplicate-order protection, CRUD, status transitions, search/filtering, pagination, creation, editing, permissions, and four-language direction; added app-level route tests for menu navigation, direct URL access, and unauthorized access.
- Also fixed the row status select to preselect the current shipment status via `[selected]` so the control reflects the stored workflow state on first render.

### Verified
- `npx ng build` succeeds (existing unrelated CSS budget warnings only).
- `npx ng test --watch=false` - 40 test files, 365 tests all passing.

## 2026-12-11 - Order Tracking Module

### Implemented
- Added a read-only, mock-only Order Tracking module under `frontend/cms/src/app/shipping/`.
- `order-tracking.models.ts` - `TrackingEvent`, `TrackingEventStatus` (`pending`, `processing`, `shipped`, `inTransit`, `outForDelivery`, `delivered`, `failed`, `cancelled`), and `TrackingRecord` types.
- `order-tracking.mock.ts` - derives realistic event histories from each shipment's current status: pending shipments show one event, delivered shipments show the full pending-to-delivered chain, failed shipments stop at failure, and cancelled shipments show pending then cancelled. Timestamps spread across each shipment's created/updated window and include event locations.
- `OrderTrackingService` - computed from `ShipmentsService`, so tracking records stay in sync with the shipment store; exposes `records`, distinct sorted `carriers`, `getByShipmentId`, and `hasTrackingNumber`.
- `OrderTrackingPage` - search across shipment number, order number, customer name, carrier, and tracking number; current-status and carrier filters; clear-filters; pagination; empty and no-result states; details dialog. The dialog shows order, shipment, carrier, tracking number, shipping method, shipment/estimated dates, current status, and a chronologically sorted status timeline.
- Missing tracking numbers render a localized "No tracking number" / "Not available" fallback in both the list and details.
- The module is strictly read-only: no create, edit, delete, event mutation, or shipment status changes. Shipment management remains in the Shipments module.
- `order-tracking.copy.ts` - English, Persian, German, and Arabic copy. Persian and Arabic render RTL; English and German render LTR.
- Reused shared CMS classes and tokens (`cms-form-page`, `cms-page-heading`, `cms-breadcrumbs`, `cms-empty-state`, `cms-icon-action`, `cms-details-*`, `cms-pagination-*`).
- Routing: the existing Shipping > Order Tracking menu entry now lazy-loads the list at `/shipping/tracking`. Access is protected by the existing `Shipping.View` permission. Shipping Methods and Shipments routes are unchanged.
- Seeded shipment `shipment-004` intentionally has a blank tracking number so the missing-tracking path is exercised by mock data and tests.
- Tests: added service and page specs covering record generation, status-derived histories, chronological ordering, carrier listing, shipment-store reactivity, rendering, search, filtering, pagination, filter clearing, details timeline, missing tracking data, read-only guarantees, and four-language direction; added app-level route tests for menu navigation and unauthorized access.

### Verified
- `npx ng build` succeeds (existing unrelated CSS budget warnings only).
- `npx ng test --watch=false` - 42 test files, 383 tests all passing.

## 2026-12-11 - Pages Module

### Implemented
- Added a mock-only Pages module under `frontend/cms/src/app/content/pages/`.
- `page.models.ts` - `CmsPage`, `PageDraft`, `PageStatus` (`draft`, `published`), `PageStatusFilter`, and `PAGE_STATUSES`. Pages carry title, unique slug, content, excerpt, status, SEO title/description, and created/updated dates.
- `pages.mock.ts` - twelve seeded pages with unique slugs and a mix of draft and published statuses; content is long enough to span two pages at the default page size of 10.
- `PagesService` - signal-based in-memory CRUD (`getById`, `create`, `update`, `delete`, `setStatus`) plus `slugExists` with trimmed, case-insensitive comparison. Create/update reject duplicate slugs and set timestamps; updates preserve `createdAt` and refresh `updatedAt`.
- `PagesListPage` - search by title and slug (case-insensitive, immediate), All/Draft/Published status filter, combined filtering, clear-filters, pagination (10 per page), empty and no-result states, publish/unpublish, and shared `ConfirmDialog` delete flow with notifications.
- Pagination resets to page 1 on search and status changes, clamps to the last valid page when filtering or deletion reduces results, and respects previous/next boundaries.
- `PageFormPage` - Reactive Forms create/edit page with title, slug, content, excerpt, status, SEO title, and SEO description; trimmed values, edit pre-population, and unknown-ID redirect. Users without `Content.Publish` get a disabled status control and can only save drafts.
- Validation covers required title/slug/content, slug format (lowercase letters, numbers, hyphens), duplicate slugs, and field length limits.
- `pages.copy.ts` - English, Persian, German, and Arabic copy. Persian and Arabic render RTL; English and German render LTR.
- Reused shared CMS classes and tokens (`cms-form-page`, `cms-page-heading`, `cms-breadcrumbs`, `cms-form-section`, `cms-field`, `cms-form-actions`, `cms-success-notice`, `cms-empty-state`, `cms-icon-action`, `cms-pagination-*`).
- Routing: the existing Content Management > Pages menu entry now lazy-loads the list at `/content/pages` with `Content.View`; `/content/pages/create` uses `Content.Create` and `/content/pages/:id/edit` uses `Content.Edit`. Publish and delete actions use the existing `Content.Publish` and `Content.Delete` permissions via `HasPermissionDirective`. No permission IDs were added. Blog & Articles, Banners & Sliders, and Website Menus keep their existing fallback routes.
- Tests: added service, list page, and form page specs covering seeding, duplicate-slug protection, CRUD, publishing, combined search/status filtering, pagination boundaries, page reset after filtering, deletion of the last item on the current page, validation, permission-gated actions, and four-language direction; added app-level tests for menu navigation, direct create URL, and unauthorized access.

### Verified
- `npx ng build` succeeds (existing unrelated CSS budget warnings only).
- `npx ng test --watch=false` - 45 test files, 411 tests all passing.

## 2026-12-11 - Blog & Articles Module

### Implemented
- Added a mock-only Blog & Articles module under `frontend/cms/src/app/content/blog/`.
- `article.models.ts` - `Article`, `ArticleDraft`, `ArticleStatus` (`draft`, `published`, `archived`), `ArticleStatusFilter`, `ARTICLE_STATUSES`, and `ARTICLE_CATEGORIES`. Articles carry title, unique slug, excerpt, content, featured image URL, category, author, tags, SEO title/description, status, and created/updated/published dates.
- `articles.mock.ts` - fourteen seeded articles across five categories with unique slugs, a mix of draft, published, and archived statuses, and enough rows to span two pages at the default page size of 10.
- `ArticlesService` - signal-based in-memory CRUD (`getById`, `create`, `update`, `delete`, `setStatus`) plus `slugExists` with trimmed, case-insensitive comparison. Create/update reject duplicate slugs and set timestamps; updates preserve `createdAt`; published dates are set on first publish, retained when archived, and cleared when returned to draft.
- `ArticlesListPage` - case-insensitive search by title and slug, All/Draft/Published/Archived status filter, All + five-category category filter, combined filtering, clear-filters, pagination (10 per page), empty and no-result states, publish/unpublish, details dialog, and shared `ConfirmDialog` delete flow with notifications.
- Pagination resets to page 1 on search/status/category changes, clamps to the last valid page when filtering or deletion reduces results, and respects previous/next boundaries.
- `ArticleFormPage` - Reactive Forms create/edit with title, slug, excerpt, content (textarea, as no rich-text editor exists in the project), featured image URL, category, author, comma-separated tags, SEO title/description, and status; trimmed values, tag de-duplication, edit pre-population, and unknown-ID redirect. Users without `Content.Publish` get a disabled status control and keep articles in draft.
- Validation covers required title/slug/content/category/author, slug format (lowercase letters, numbers, hyphens), duplicate slugs, http(s) featured image URLs, and field length limits.
- `articles.copy.ts` - English, Persian, German, and Arabic copy. Persian and Arabic render RTL; English and German render LTR.
- Reused shared CMS classes and tokens (`cms-form-page`, `cms-page-heading`, `cms-breadcrumbs`, `cms-form-section`, `cms-field`, `cms-form-actions`, `cms-success-notice`, `cms-empty-state`, `cms-details-dialog`, `cms-icon-action`, `cms-danger-action`, `cms-pagination-*`).
- Routing: the existing Content Management > Blog & Articles menu entry now lazy-loads the list at `/content/blog` with `Content.View`; `/content/blog/create` uses `Content.Create` and `/content/blog/:id/edit` uses `Content.Edit`. Publish and delete actions use the existing `Content.Publish` and `Content.Delete` permissions via `HasPermissionDirective`. No permission IDs were added and Pages routes are unchanged. Banners & Sliders and Website Menus keep their existing fallback routes.
- Tests: added service, list page, and form page specs covering seeding, duplicate-slug protection, CRUD, publishing and archived dates, details rendering, combined search/status/category filtering, pagination boundaries, page reset after filtering, deletion of the last item on the current page, validation, permission-gated actions, and four-language direction; added app-level tests for menu navigation, direct create URL, and unauthorized access.

### Verified
- `npx ng build` succeeds (existing unrelated CSS budget warnings only).
- `npx ng test --watch=false` - 48 test files, 441 tests all passing.

## 2026-12-11 - Banners & Sliders Module

### Implemented
- Added a mock-only Banners & Sliders module under `frontend/cms/src/app/content/banners/`.
- `banner.models.ts` - `Banner`, `BannerDraft`, `BannerType` (`banner`, `slider`), `BannerStatus` (`active`, `inactive`), and filter types. Entries carry title, subtitle, type, desktop/mobile image URLs, target link, CTA text, display order, status, optional start/end dates, and created/updated timestamps.
- `banners.mock.ts` - thirteen seeded entries (seven banners, six sliders) with mixed active/inactive statuses, realistic destinations, display orders, and schedules; enough rows to span two pages at the default page size of 10.
- `BannersService` - signal-based in-memory CRUD (`getById`, `create`, `update`, `delete`), `nextDisplayOrder`, and `setStatus`. Create/update trim text fields and set timestamps; updates preserve `createdAt`.
- `BannersListPage` - case-insensitive search by title and subtitle, All/Banner/Slider type filter, All/Active/Inactive status filter, combined filtering, clear-filters, pagination (10 per page), and empty/no-result states. Results are ordered by display order then title.
- List rows show a preview thumbnail, title/subtitle, type and status badges, display order, schedule (or "Always"), last-updated date, and permission-gated activate/deactivate, edit, and delete actions with the shared `ConfirmDialog`.
- Pagination resets to page 1 on search/type/status changes, clamps to the last valid page when filtering or deletion reduces results, and respects previous/next boundaries.
- `BannerFormPage` - Reactive Forms create/edit with title, subtitle, type, desktop/mobile image URLs, target link, CTA text, display order, status, and optional start/end dates; trimmed values, edit pre-population, desktop and mobile previews, and unknown-ID redirect. New entries default to the next display order. Users without `Content.Publish` get a disabled status control and save entries as inactive.
- Validation covers required title/image/display order, http(s) image URLs, internal-or-http(s) target links, start/end date ordering, and field length limits.
- `banners.copy.ts` - English, Persian, German, and Arabic copy. Persian and Arabic render RTL; English and German render LTR.
- Reused shared CMS classes and tokens (`cms-form-page`, `cms-page-heading`, `cms-breadcrumbs`, `cms-form-section`, `cms-field`, `cms-form-actions`, `cms-success-notice`, `cms-empty-state`, `cms-icon-action`, `cms-danger-action`, `cms-pagination-*`).
- Routing: the existing Content Management > Banners & Sliders menu entry now lazy-loads the list at `/content/banners` with `Content.View`; `/content/banners/create` uses `Content.Create` and `/content/banners/:id/edit` uses `Content.Edit`. Activate/deactivate uses the existing `Content.Publish` permission and delete uses `Content.Delete` via `HasPermissionDirective`. No permission IDs were added and Pages/Blog routes are unchanged. Website Menus keeps its existing fallback route.
- Tests: added service, list page, and form page specs covering seeding, display order, CRUD, activation, image/target/date validation, previews, combined filtering, pagination boundaries, page reset after filtering, deletion of the last item on the current page, permission-gated actions, and four-language direction; added app-level tests for menu navigation, direct create URL, and unauthorized access.

### Verified
- `npx ng build` succeeds (existing unrelated CSS budget warnings only).
- `npx ng test --watch=false` - 51 test files, 469 tests all passing.

## 2026-12-12 - Website Menus Module

### Implemented
- Added a mock-only Website Menus module under `frontend/cms/src/app/content/menus/`.
- `menu.models.ts` - `Menu`, `MenuItem`, `MenuDraft`, `MenuLocation` (`header`, `footer`, `mobile`, `sidebar`), `MenuStatus` (`active`, `inactive`), `MenuStatusFilter`, and `MENU_MAX_DEPTH = 3`. Items carry label, URL, internal/external link type, parent ID, display order, status, and open-in-new-tab.
- `menus.mock.ts` - twelve seeded menus across all four locations with nested item trees, unique names, realistic storefront links, and a mix of active and inactive statuses; enough rows to span two pages at the default page size of 10.
- `MenusService` - signal-based in-memory CRUD (`getById`, `create`, `update`, `delete`, `setStatus`) with trimmed text, cloned item arrays, preserved `createdAt` on update, and case-insensitive duplicate-name checks.
- `menu-item.utils.ts` - tree building and flattening with depth, missing-parent fallback, depth/descendant checks, cycle-safe parent validation, next sibling order, sibling move helpers, and item validation for required label/URL, internal (`/...`) and http(s) external URLs, duplicates under the same parent, nesting depth, and non-negative order.
- `MenusListPage` - case-insensitive search by name and description, All/Active/Inactive status filter, combined filtering, clear-filters, pagination (10 per page), and empty/no-result states. Results are sorted by name.
- List rows show name/description, location, item count, status, last-updated date, and permission-gated structure, activate/deactivate, edit, and delete actions with the shared `ConfirmDialog`.
- Structure dialog flattens the nested tree with indentation and shows link type, new-tab, and inactive-item badges.
- `MenuFormPage` - Reactive Forms create/edit with menu name, location, description, status, and a local item editor. Items can be added as top-level or child entries, edited, removed with their descendants, and reordered within their siblings.
- Item editor covers label, internal/external link type, URL, parent, display order, status, and open-in-new-tab. Parent choices exclude the edited item and its descendants, and the form enforces a three-level nesting limit.
- Menu details and item state are saved together through `MenusService`; values are trimmed, duplicate menu names are rejected, unknown IDs redirect to the list, and a live indented structure preview is always visible.
- Users without `Content.Publish` cannot change menu/item status and save new menus or items as inactive.
- `menus.copy.ts` - English, Persian, German, and Arabic copy. Persian and Arabic render RTL; English and German render LTR.
- Reused shared CMS classes and tokens (`cms-form-page`, `cms-page-heading`, `cms-breadcrumbs`, `cms-form-section`, `cms-field`, `cms-form-actions`, `cms-success-notice`, `cms-empty-state`, `cms-details-*`, `cms-icon-action`, `cms-danger-action`, `cms-pagination-*`).
- Routing: the existing Content Management > Website Menus menu entry now lazy-loads the list at `/content/menus` with `Content.View`; `/content/menus/create` uses `Content.Create` and `/content/menus/:id/edit` uses `Content.Edit`. Activate/deactivate uses the existing `Content.Publish` permission and delete uses `Content.Delete` via `HasPermissionDirective`. No permission IDs were added and Pages/Blog/Banners routes are unchanged.
- Tests: added service, menu-item utility, list page, and form page specs covering seeding, duplicate-name protection, CRUD, tree/depth/descendant logic, sibling reordering, nested add/edit/remove, URL and duplicate validation, pagination boundaries, page reset after filtering, deletion of the last item on the current page, permission-gated actions, and four-language direction; added app-level tests for menu navigation, direct create URL, and unauthorized access.

### Verified
- `npx ng build` succeeds (existing unrelated CSS budget warnings only).
- `npx ng test --watch=false` - 55 test files, 509 tests all passing.

## 2026-12-12 - Banners & Sliders Thumbnail Fix

### Fixed
- Root cause: `banners.mock.ts` pointed every `imageUrl` and `mobileImageUrl` at `images.example.com`, a reserved host that does not resolve, so list thumbnails always failed to load.
- Replaced all seeded banner and slider images with reachable `placehold.co` placeholder URLs, keeping distinct desktop (1200x500) and mobile (800x900) variants per item.
- `BannersListPage` now resolves thumbnails through `thumbnailUrl()` and swaps a failed image for the existing empty-image placeholder via an `(error)` handler, so broken or missing URLs no longer render a broken-image icon.
- Tests: updated thumbnail expectations to the seeded URLs and added coverage for reachable non-reserved hosts and the failed-thumbnail fallback.

### Verified
- `npx ng test --watch=false` - 55 test files, 511 tests all passing.
- `npx ng build` succeeds (existing unrelated bundle/CSS budget warnings only; no Banners warning).

## 2026-12-12 - Reports & Analytics Module

### Implemented
- Added a frontend-only Reports & Analytics module under `frontend/cms/src/app/reports/`.
- `report.models.ts` - report period, granularity, inventory status, date range, order/line, bucket aggregate, sales summary, status breakdown, product performance, customer summary/performance/growth, filter, and inventory row types. Only existing `OrderStatus` values are reused.
- `report-dates.ts` - 7/30/90-day and year-to-date presets, inclusive day counting, date math, and automatic day/week/month bucket building for short, medium, and long ranges.
- `reports.mock.ts` - deterministic seeded 365-day order dataset built from existing mock customers and products with weighted customer/product/status selection and staggered customer acquisition dates, so new/returning and low-performer reports have realistic data.
- `ReportsService` - range, category, status, customer-group, and warehouse filtering plus sales summary/series/status breakdown, product performance, customer summary/growth/performance, and inventory units/value/low-stock/out-of-stock/warehouse aggregations.
- Report pages:
  - Overview with 30-day revenue, orders, units sold, and low-stock KPIs plus links to all five reports.
  - Sales overview with revenue/orders/average KPIs, revenue trend, and revenue-by-period table.
  - Orders report with order trend, status distribution chart, and status count/value/share table.
  - Product report with units/revenue KPIs, best-seller chart and table, and low performers.
  - Customer report with unique/new/returning KPIs, customer growth trend, new-vs-returning table, and top customers by value.
  - Inventory report with units/value/low-stock/out-of-stock KPIs, stock-by-status and stock-by-warehouse charts, stock level table, and low-stock table.
- Added `ReportTrendChart` and `ReportBarChart` as small standalone presentational components using inline SVG/CSS; no charting dependency was added.
- All KPIs, charts, and tables are signal-driven and recompute when the date preset or dimension filter changes. Date presets are 7 days, 30 days, 90 days, and this year; filters are category, order status, customer group, and warehouse where relevant.
- Added `reports.copy.ts` with English, Persian, German, and Arabic copy. Persian and Arabic render RTL and English/German LTR through the existing admin language service.
- Reused shared report styles split across `report-shared.css` and `report-widgets.css` for layout, KPI cards, filters, panels, tables, badges, empty/no-data states, and overview links.
- Routing: `/reports`, `/reports/sales`, `/reports/orders`, `/reports/best-sellers`, `/reports/customers`, and `/reports/inventory` are lazy-loaded with the existing `Reports.View` permission. The existing Reports & Analytics menu now has overview, sales, orders, best sellers, customers, and inventory leaves with explicit route paths.
- No permission IDs, dependencies, backend calls, or unrelated module changes were added. No CSV export was added because the project has no existing export utility.

### Tests
- Added date utility tests for presets, inclusive day counting, and day/week/month buckets.
- Added service tests for sales summary/series, category revenue, status reconciliation, product performance, customer new/returning/growth/group filtering, inventory value/status/warehouse filtering, inclusive date boundaries, and empty ranges.
- Added page tests verifying overview links and that period/category/status/group/warehouse filters change KPIs, charts, and tables.
- Added chart component tests for bar scaling, trend rendering, and empty states.
- Added app-level tests for navigating every report route, active menu state, and denying reports navigation without `Reports.View`.

### Verified
- `npx ng test --watch=false` - 59 test files, 543 tests all passing.
- `npx ng build` succeeds (existing bundle/CSS budget warnings only; no Reports stylesheet warning).
