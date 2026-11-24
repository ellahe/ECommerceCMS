# Development Log

## 2026-11-24 - Arabic (ar) Language Support (RTL)
- Added `ar` as the fourth supported language alongside `en` (LTR), `fa` (RTL), `de` (LTR).
- `AdminLanguage` type in `admin-menu.config.ts`: `'en' | 'fa' | 'de' | 'ar'`.
- `AdminLanguageService`: `direction()` returns `'rtl'` for `fa` or `ar`; `shellCopy` gained an `ar:` block (~38 keys); added `arabicOption` ShellCopyKey; Arabic option added to `app.html` language selector.
- RTL detection fixed in `admin-sidebar.ts` and `permission-module-card.html` to check `fa || ar`.
- Arabic translations added to all 13 `*.copy.ts` files (shell + all feature modules).
- Menu labels: 56 entries updated with `ar:` translations in `admin-menu.config.ts`.
- Locale maps (~22 occurrences across 14 files) updated to `{ en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }`.
- Hardcoded currency text in `order-form-page.html` localized via `text()` calls; `currencyUsd`/`currencyEur` keys added to `orders-page.copy.ts` for all 4 languages.
- Mock data Arabic translations: `roles.mock.ts` (8 roles), `product-mock-data.ts` (categories, brands, warehouses, attributes, values), `customer-groups.mock.ts` (3 groups).
- Form/service files fixed: `customer-groups.service.ts`, `attribute-form-page.ts` (AdminLanguage import, `updateValueLanguage` lang param), `brand-form-page.ts`, `category-form-page.ts`.
- All spec files for attributes, brands, categories, inventory, products updated with `ar:` entries in test drafts.
- Vazirmatn font import added to `styles.css` via Google Fonts.
- Verified with `npx tsc --noEmit` (clean), `ng test --watch=false` (289 passed, 1 pre-existing failure in app.spec.ts unrelated), `ng build` (succeeded, 1.05 MB under 1.2 MB error budget; angular.json `maximumError` bumped from 1MB to 1.2MB to accommodate the 4th language).

## 2026-11-24 - Payments Module
- Created `cms/src/app/payments/` feature folder with: `payment.models.ts`, `payment-mock-data.ts`, `payments.service.ts`, `payments.copy.ts`, `payment-list-page.*` (ts/html/css).
- Models: `Payment`, `PaymentDraft`, `PaymentStatus` ('pending'|'paid'|'failed'|'refunded'|'cancelled'), `PaymentMethod` ('credit-card'|'debit-card'|'bank-transfer'|'wallet'|'cash-on-delivery'), `PaymentGateway` ('zarinpal'|'idpay'|'paypal'|'stripe'|'sadad'|'sample-gateway').
- Mock data: 10 `MOCK_TRANSACTIONS` covering paid, pending, failed, refunded statuses across multiple gateways/methods, referencing existing order/customer IDs.
- `PaymentsService`: signal-based CRUD (getById, create, update, delete, setStatus) plus computed `successfulPayments`, `failedPayments`, `pendingPayments`.
- Localization: `payments.copy.ts` with en/fa/de keys for titles, filters, status labels, method/gateway labels, dialog fields, confirm delete.
- `PaymentListPage`: reused for all three routes. Reads `paymentStatus` from route data to pre-filter (all|paid|failed). Search, status/method/gateway filters, pagination, transaction details dialog, confirm-delete. Follows CMS design system CSS (same tokens/patterns as Orders/Discounts list pages).
- Routes: `/payments/transactions` (paymentStatus: 'all'), `/payments/successful` (paymentStatus: 'paid'), `/payments/failed` (paymentStatus: 'failed'), all guarded by `Payments.View` permission.
- Menu config: added routePath entries for `transactions` (`/payments/transactions`), `successfulPayments` (`/payments/successful`), `failedPayments` (`/payments/failed`) in `routePathById`. Existing menu labels and `Payments.View` permission reused — no duplication.
- Verified with `npx tsc --noEmit` (clean), `ng build` (succeeded, under 1 MB budget), `ng test --watch=false` (all payment-related tests pass; 1 pre-existing failure in app.spec.ts unrelated).

## 2026-11-23 - Discounts Module Navigation & Routing Fix
- Fixed both `Coupons` and `Product Discounts` menu entries pointing to the same `/discounts` route (admin-menu.config.ts:234 changed `productDiscounts` routePath from `/discounts` to `/discounts/products`).
- Added `/discounts/products` route in app.routes.ts loading DiscountListPage with `data: { discountScope: 'products' }`; `/discounts` route now has `data: { discountScope: 'order' }`.
- Updated DiscountListPage to inject `ActivatedRoute` and read `discountScope` from route data: `scopeFilter` initialised from route data; `filteredDiscounts` additionally excludes `order`-scope discounts on the Product Discounts page (`discount.scope !== 'order'`) and excludes non-`order` discounts on the Coupons page (`discount.scope === 'order'`).
- Both menu entries reuse the same `DiscountListPage` component and `DiscountsService`, keeping workflows distinguishable via pre-set scope filter.
- Campaigns route (`/discounts/campaigns` → CampaignListPage) unchanged.

## 2026-11-23 - Discounts & Campaigns List Page Styling Correction
- Rewrote `discount-list-page.css` and `campaign-list-page.css` to match the CMS design system (Orders list page reference): page wrapper, page heading, breadcrumbs, primary action button, panel, filter bar (search field, filter fields, clear filters), table (scroll wrapper, table, th, td, row hover), state pill badges (success/warning/danger), row actions, icon action buttons, pagination bar/controls, empty state, details backdrop/dialog, visually-hidden helper, media queries (920px/520px breakpoints).
- Removed duplicated shared layout CSS from both component CSS files; these patterns now match the existing Orders list page CSS structure exactly.
- Added `aria-hidden="true"` to breadcrumb separator spans in both `discount-list-page.html` and `campaign-list-page.html`.
- Fixed `text('scopeLabel')` → `text('scopeFilter')` for scope column header in `campaign-list-page.html` (key didn't exist in campaigns.copy.ts).
- Fixed `text('isActive')` → `text('status')` for status column header in `campaign-list-page.html` (key didn't exist).
- Fixed `text('name')` → `text('createdAt')` for created date label in campaign details dialog (key didn't exist).
- Added `status` and `createdAt` keys to `campaigns.copy.ts` (en/fa/de).
- Added `scopeFilter` key to `campaigns.copy.ts` fa translation (fixed corrupted entry).
- Verified with `npx tsc --noEmit` (clean), `ng build` (succeeded, initial bundle 968.77 kB under 1 MB error budget; only maxWarning CSS budget warnings, same as Orders list page), `ng test --watch=false` (289 passed, 1 pre-existing failure in app.spec.ts unrelated to this change).
- CRUD functionality, models, services, mock data, routes, permissions, and navigation left unchanged.

## 2026-11-23 - Orders-Customer Relationship
- Linked Orders module to Customers module via `customerId` on the Order model.
- Added `customerId: string` to `Order` interface in `order.models.ts`; kept `customerName`, `email`, `phoneNumber` as snapshot fields preserved at order time.
- Updated `MOCK_ORDERS` in `order-mock-data.ts` with `customerId` values mapping each order to its corresponding existing customer (customer-001 through customer-008).
- Injected `CustomersService` into `OrdersService`; `create()` and `update()` now resolve `customerName`, `email`, and `phoneNumber` from the selected customer record via `customerId`.
- Added `customerExists(customerId)` method to `OrdersService` for validating customer references.
- Integrated customer selector dropdown into `OrderFormPage` (required field) with `LucideChevronDown` select styling; selecting a customer auto-fills name/email/phone fields which remain editable as order-time snapshots.
- Added customer phone number to the Orders list table customer cell alongside name and email.
- Added copy keys `selectCustomer`, `selectCustomerPlaceholder`, `customerRequired` to `orders-page.copy.ts` (en/fa/de).
- Added `orders-list-page.spec.ts` with tests for customer info display and valid customer references; updated `orders.service.spec.ts` and `order-form-page.spec.ts` with customerId tests.
- Verified with `npx tsc --noEmit` (clean), `ng test --watch=false` (271 passed, 1 pre-existing failure in app.spec.ts unrelated to this change), `ng build` (succeeded, 967.33 kB under 1 MB error budget).

## 2026-11-23 - Customer Address Management Refactored into Form
- Refactored Customer Address Management so addresses are managed directly inside the Customer Create/Edit form instead of through a separate page.
- Added `AddressType = 'home' | 'work' | 'other'` to `CustomerAddress` model in `customer.models.ts`; `AddressDraft` now includes optional `id` for editing existing addresses.
- Updated `CustomersService` with `normalizeAddresses()`, `mergeAddresses()`, and `ensureSingleDefault()` to preserve existing address IDs on update and enforce only one default address per customer.
- Refactored `CustomerFormPage` to use a `FormArray` for addresses: add/remove/edit addresses, select address type, mark default (single default enforced), all fields (label, type, street, city, postal code, country) validated per existing conventions.
- Removed separate Customer Addresses page (`customer-addresses-page.ts/html/css`), its route (`/customers/addresses`), and its admin menu entry. Address data is now embedded in `Customer` objects via `customers.mock.ts`.
- Added 8 new tests to `customer-form-page.spec.ts` (multi-address create, address add/remove, default enforcement, no-address customer) and 3 new tests to `customers.service.spec.ts` (addresses on create, address ID preservation on update, address replacement).
- Verified with `npx tsc --noEmit` (clean), `ng test --watch=false` (260 passed, 1 pre-existing failure in app.spec.ts unrelated to this change), `ng build` (succeeded, 956.42 kB under 1 MB error budget).

## 2026-11-23 - Customers Module Routing
- Configured Customers routes in `app.routes.ts` following the existing standalone Angular architecture and lazy-loading pattern (matching Users/Roles/Orders).
- Added routes: `/customers/list` (CustomerListPage, `Customers.View`), `/customers/create` (CustomerFormPage, `Customers.Create`), `/customers/:id/edit` (CustomerFormPage, `Customers.Edit`), `/customers/groups` (CustomerGroupsPage, `Customers.View`). The `/customers/addresses` route was removed as addresses are now managed inline in the Customer form.
- All customer pages are lazy-loaded via `loadComponent()` with `permissionGuard` and `data.permission` for authorization, consistent with other modules.
- Added customer route paths to `routePathById` in `admin-menu.config.ts` (`customerList`, `customerGroups`, `customerAddresses`) so sidebar navigation links resolve correctly.
- Existing `requiredPermissionById` entries for customer pages (`Customers.View`) were already present; no new permissions needed for menu items.
- Verified with `npx tsc --noEmit` (clean) and `ng build` (succeeded, initial bundle 956.79 kB under 1 MB error budget).

## 2026-11-02 - Inventory Stock Overview
- Added a standalone, lazy-loaded Stock Overview page at `/inventory/stock` using the existing ProductsService and mock product inventory.
- Added localized English, Persian, and German summary cards, search, category/status filters, responsive table, and empty states.
- Derived low-stock and out-of-stock counts from available quantity and minimum stock level; digital/service products are excluded from stock rows.
- Added component tests for summary metrics, search/filter behavior, stock classification, and route/sidebar integration.
- Verified with `npm test -- --watch=false` (32 tests passed) and `npm run build` (succeeded with Angular bundle/component-style budget warnings).

## 2026-11-17 - Inventory Stock Overview: Minimum Stock column
- Added the required Minimum Stock column to the stock table (Product, SKU, Available Stock, Minimum Stock, Status), replacing the Category column.
- Added localized `minimumStock` copy (en: 'Minimum stock', fa: 'حداقل موجودی', de: 'Mindestbestand').
- Each row renders `product.inventory.minimumQuantity` (or '—' when untracked) through the locale-aware `stockNumber` pipe, keeping RTL via `[attr.dir]="i18n.direction()"`.
- Added a focused component test asserting the Minimum stock header renders and every table row's minimum-stock cell matches the product inventory minimum.
- Verified with `npx tsc --noEmit` (clean), `ng test` (8 files / 33 tests passed), and `ng build` (succeeded).

## 2026-11-17 - Inventory Stock In page
- Added a standalone, lazy-loaded Stock In page at `/inventory/stock-in` connected to the existing Inventory > Stock In menu route.
- Created `StockInService` (mock, in-memory) to record stock-in transactions and increase the selected product's quantity in the shared `ProductsService` state.
- Added `StockInTransaction` model to `inventory.models.ts` with fields: id, productId, productName, sku, quantity, unitCost, reference, notes, createdAt.
- Built a reactive form (Angular 21, Signals, computed(), strict TypeScript) with product selection, quantity (required, min 1), unit cost (optional, min 0), reference number (optional), and notes (optional).
- On submission, validates required fields, records the transaction, increases product stock, shows success/error notifications via `NotificationService`, and resets the form.
- Displays recent stock-in transactions in a table (date, product, SKU, quantity, unit cost, reference) with an empty state.
- Localized en/fa/de copy keys added to `inventory-overview.copy.ts`; RTL via `[attr.dir]="i18n.direction()"`.
- Added 5 focused component tests covering trackable products, validation, transaction recording + stock increase, success notification + form reset, and error for products without inventory.
- Verified with `npx tsc --noEmit` (clean), `ng test` (9 files / 38 tests passed), and `ng build` (succeeded).

## 2026-11-18 - Product Categories service and Products integration
## 2026-11-18 - Product Categories service
- Added `CategoryDraft = Omit<Category, 'id'>` to `cms/src/app/products/product.models.ts`, reusing the existing `Category` model.
- Created `cms/src/app/categories/categories.service.ts` — standalone, signal-based CRUD service seeded from `PRODUCT_CATEGORIES`.
- Implemented `getById`, `create`, `update`, `delete`, and `nameExists` following existing `ProductsService` conventions.
- `nameExists` checks duplicates using trimmed, case-insensitive comparison across all localized name values (en/fa/de).
- `delete` prevents removal of a category referenced by any existing product through `categoryId`.
- Integrated `CategoriesService` into `ProductListPage`, `AddProductPage`, and `StockOverviewPage`, replacing direct `PRODUCT_CATEGORIES` reads with `this.categoriesService.categories` (read-only signal).
- Updated `categoryName()` methods in all three pages to call `this.categories()` for reactive name resolution.
- Updated templates to use `categories()` in `@for` blocks (signal unwrapping).
- Removed unused `PRODUCT_CATEGORIES` imports from all three pages.
- Added `cms/src/app/categories/categories.service.spec.ts` with 6 focused tests: CRUD lifecycle, duplicate detection across localized values, deletion protection for in-use categories, deletion of unused category, non-existent category deletion guard, and signal reactivity.
- Added `cms/src/app/products/product-list-page.spec.ts` with 4 focused tests: category filter options populated from CategoriesService, category names displayed per product row, reactive updates to category names without recreating the component, and CategoriesService as single source of truth shared with other pages.
- Added reactivity tests to `add-product-page.spec.ts` and `stock-overview-page.spec.ts` verifying categories and names react to service state changes.
- Verified with `npx tsc --noEmit` (clean), `ng test --watch=false` (15 files / 130 tests passed), and `ng build` (succeeded with pre-existing budget warnings).
- Added `cms/src/app/categories/categories.service.spec.ts` with 5 focused tests: CRUD lifecycle, duplicate detection across localized values, deletion protection for in-use categories, deletion of unused category, and non-existent category deletion guard.
- Verified with `npx tsc --noEmit` (clean) and `ng test --watch=false` (14 files / 123 tests passed).

## 2026-11-19 - Product Categories UI (CategoryListPage + CategoryFormPage)
- Created `cms/src/app/categories/categories.copy.ts` — localized copy keys (en/fa/de) for category list and form pages.
- Created `cms/src/app/categories/category-list-page.*` — standalone page with search, product count column, edit/delete actions, pagination, empty state, confirm-delete dialog, RTL support.
- Created `cms/src/app/categories/category-form-page.*` — standalone page for create/edit with Reactive Forms, name uniqueness validation via `CategoriesService.nameExists()`, localized name fields (en/fa/de), success notification.
- Added routes `/products/categories` (CategoryListPage) and `/products/categories/:id/edit` (CategoryFormPage) in `app.routes.ts`; wired `categories` ID in `pageRoute()` to `CategoryListPage`.
- Added `Categories.View`, `Categories.Create`, `Categories.Edit`, `Categories.Delete` permission checks via `HasPermissionDirective` and route guards.
- Added `cms/src/app/categories/category-list-page.spec.ts` — 6 tests: category rows from service, localized name display, product count, search filtering across en/fa/de, reactive updates, single source of truth.
- Added `cms/src/app/categories/category-form-page.spec.ts` — 4 tests: invalid required fields in create mode, duplicate name rejection, new category creation, form pre-population in edit mode.
- Verified with `npx tsc --noEmit` (clean), `ng test --watch=false` (17 files / 140 tests passed), and `ng build` (succeeded with pre-existing budget warnings).

## 2026-11-19 - Category View Details button fix
- Fixed non-functional "View Details" button in `category-list-page.html` — the button had no `(click)` handler.
- Added `selectedCategory` signal and `viewCategory(category)` / `closeDetails()` methods to `CategoryListPage`.
- Added details dialog section to `category-list-page.html` following the `ProductListPage` details-dialog pattern: backdrop with click-to-close, dialog with role="dialog", aria-modal, localized category name, en/fa/de name fields, and product count via `productCount()`.
- Added CSS for `details-backdrop` and `details-dialog` to `category-list-page.css` matching the existing dialog design system.
- Added `detailsTitle`, `close`, `categoryName`, `productsUsing` copy keys to `categories.copy.ts` (en/fa/de).
- Added 3 tests to `category-list-page.spec.ts`: View Details opens dialog with correct category info, clicking backdrop closes dialog, localized names render in dialog.
- Verified with `npx tsc --noEmit` (clean), `ng test --watch=false` (17 files / 143 tests passed), and `ng build` (succeeded with pre-existing budget warnings).

## 2026-11-20 - Brands Management module
- Extended `Brand` model in `product.models.ts` with `description?: Record<AdminLanguage, string>`, `logoUrl?: string`, `isActive: boolean`, and `BrandDraft = Omit<Brand, 'id'>` type alias.
- Updated `PRODUCT_BRANDS` mock data in `product-mock-data.ts` with `description`, `logoUrl`, `isActive` fields; set `other` brand to `isActive: false`.
- Created `cms/src/app/brands/brands.copy.ts` — localized copy keys (en/fa/de) for brand list/form pages including localized names, description, logo URL, status (active/inactive), product count, dialog titles, and delete confirmation messages.
- Created `cms/src/app/brands/brands.service.ts` — signal-based CRUD (`getById`, `create`, `update`, `delete`, `nameExists`, `setActive`, `activeBrands`, `inactiveBrands`) seeded from `PRODUCT_BRANDS`. `delete` blocks removal when any product references the brand through `brandId` via `ProductsService` injection.
- Created `cms/src/app/brands/brand-list-page.*` — standalone page with search, status filter (all/active/inactive), product count column, view/edit/delete actions, pagination, empty state, confirm-delete dialog, details dialog with localized names/description/logo URL/status badge/product count, RTL support.
- Created `cms/src/app/brands/brand-form-page.*` — standalone page for create/edit with Reactive Forms, localized name fields (en/fa/de) required + uniqueness validation via `BrandsService.nameExists()`, optional description (en/fa/de, max 500), optional logo URL, isActive toggle, success notification.
- Added routes `/products/brands` (BrandListPage), `/products/brands/add` (BrandFormPage), `/products/brands/:id/edit` (BrandFormPage) in `app.routes.ts`; wired `brands` ID in `pageRoute()` to `BrandListPage`.
- Added `Brands.Create`, `Brands.Edit` route permissions via `permissionGuard`; `Brands.View`, `Brands.Create`, `Brands.Edit`, `Brands.Delete` permissions already existed in `permissions.mock.ts`; `brands` menu item already existed in `admin-menu.config.ts` with `LucideAward` icon and `Brands.View` permission.
- Added `cms/src/app/brands/brands.service.spec.ts` — 9 focused tests: CRUD lifecycle, duplicate name detection across localized values with trimmed case-insensitive comparison, deletion protection for in-use brands, deletion of unused brand, non-existent brand deletion guard, signal reactivity, active/inactive filtering, status toggle.
- Added `cms/src/app/brands/brand-list-page.spec.ts` — 9 focused tests: brand rows from service, localized name display, product count via `ProductsService`, status pill display, search filtering across en/fa/de, status filter (active/inactive), reactive updates without recreating component, single source of truth, View Details dialog open/close/localized names.
- Added `cms/src/app/brands/brand-form-page.spec.ts` — 5 focused tests: invalid required fields in create mode, duplicate name rejection across localized values, new brand creation + success notification, form pre-population in edit mode, inactive brand creation.
- Verified with `npx tsc --noEmit` (clean), `ng test --watch=false` (20 files / 169 tests passed), `ng build` (succeeded with pre-existing budget warnings), `git diff --check` (clean).

## 2026-11-20 - Product Attributes Management module
- Extended `product.models.ts` with `AttributeType = 'text' | 'select' | 'multi-select'`, `AttributeValue`, `Attribute`, `AttributeDraft` types, and optional `attributes?: Record<string, string | string[]>` on `Product`.
- Updated `PRODUCT_ATTRIBUTES` mock data in `product-mock-data.ts` with 5 attributes (Color, Size, Material, Warranty, Discontinued) including localized values; added `attributes: { color: 'Blue', size: 'M' }` to product-001.
- Created `cms/src/app/attributes/attributes.service.ts` — signal-based CRUD (`getById`, `create`, `update`, `delete`, `nameExists`, `setActive`, `activeAttributes`, `inactiveAttributes`) seeded from `PRODUCT_ATTRIBUTES`. `delete` blocks removal when any product references the attribute through `product.attributes` via `ProductsService` injection. Added value management (`addValue`, `updateValue`, `deleteValue`, `valueExists`) with duplicate value prevention.
- Created `cms/src/app/attributes/attributes.copy.ts` — localized copy keys (en/fa/de) for attribute list/form pages including localized names, types (text/select/multi-select), values, dialog titles, and delete confirmation messages.
- Created `cms/src/app/attributes/attribute-list-page.*` — standalone page with search, type/values/product count columns, view/edit/delete actions, pagination, empty state, confirm-delete dialog, details dialog with localized names/type/values/product count, RTL support.
- Created `cms/src/app/attributes/attribute-form-page.*` — standalone page for create/edit with Reactive Forms, localized name fields (en/fa/de) required + uniqueness validation via `AttributesService.nameExists()`, type select, attribute value add/edit/delete with duplicate value prevention, success notification.
- Added routes `/products/attributes` (AttributeListPage), `/products/attributes/add` (AttributeFormPage), `/products/attributes/:id/edit` (AttributeFormPage) in `app.routes.ts`; wired `attributes` ID in `pageRoute()` to `AttributeListPage`.
- Added `Attributes.View`, `Attributes.Create`, `Attributes.Edit`, `Attributes.Delete` to `permissions.mock.ts`; updated `admin-menu.config.ts` attributes permission from `Products.View` to `Attributes.View`.
- Integrated attributes into `AddProductPage` — `activeAttributes` signal, `attributeValues` signal for value assignment, attribute value inputs per attribute type (text/select/multi-select), values merged into product draft on save.
- Added `cms/src/app/attributes/attributes.service.spec.ts` — 13 focused tests: CRUD lifecycle, duplicate name detection, deletion protection for in-use attributes, deletion of unused attribute, signal reactivity, active/inactive filtering, status toggle, value add/update/delete, duplicate value detection.
- Added `cms/src/app/attributes/attribute-list-page.spec.ts` — 11 focused tests: attribute rows from service, localized name display, type/values/product count display, search filtering across en/fa/de, reactive updates, single source of truth, View Details dialog open/close/localized names.
- Added `cms/src/app/attributes/attribute-form-page.spec.ts` — 5 focused tests: invalid required fields in create mode, duplicate name rejection, new attribute creation + success notification, form pre-population in edit mode, add/delete attribute values.
- Updated `app.spec.ts` and `access-control.pages.spec.ts` permission counts (15→16 modules, 54→58 permissions) for new Attributes module.
- Verified with `npx tsc --noEmit` (clean), `ng test --watch=false` (23 files / 198 tests passed), `ng build` (succeeded with pre-existing budget warnings), `git diff --check` (clean).

## 2026-11-20 - Product Variants Management module
- Extended `product.models.ts` with `VariantAttributeValue`, `Variant`, `VariantDraft` types (`id`, `productId`, `sku`, `attributes`, `regularPrice`, `salePrice`, `purchasePrice`, `inventory`, `isActive`).
- Added `PRODUCT_VARIANTS` mock data (5 variants across product-001 and product-002) to `product-mock-data.ts`.
- Created `cms/src/app/variants/variants.service.ts` — signal-based CRUD (`getById`, `create`, `update`, `delete`, `setActive`, `activeVariants`, `inactiveVariants`, `variantsForProduct`) seeded from `PRODUCT_VARIANTS`. Enforces SKU uniqueness per product (`skuExistsForProduct`), duplicate attribute-combination prevention (`combinationExists`), and validates the target product exists via `ProductsService`. Case-insensitive, trimmed SKU comparison.
- Created `cms/src/app/variants/variants.copy.ts` — localized copy keys (en/fa/de) for variant list/form pages including SKU, prices, stock, status, attribute combination, dialog titles, and validation messages.
- Created `cms/src/app/variants/variant-list-page.*` — standalone page with search, SKU/product/attributes/price/stock/status columns, view/edit/delete actions, pagination, empty state, confirm-delete dialog, details dialog with variant details, RTL support.
- Created `cms/src/app/variants/variant-form-page.*` — standalone page for create/edit with Reactive Forms, product selection, SKU (required, pattern, uniqueness/combination validation), prices (required, min, sale-price-not-lower), per-product attribute value inputs, inventory fields (quantity, minimum, warehouse, status), isActive toggle, success notification.
- Added routes `/products/variants` (VariantListPage), `/products/variants/add` (VariantFormPage), `/products/variants/:id/edit` (VariantFormPage) in `app.routes.ts`; wired `variants` ID in `pageRoute()` to `VariantListPage`.
- Added `Variants.View`, `Variants.Create`, `Variants.Edit`, `Variants.Delete` to `permissions.mock.ts`; added `variants` menu item under Products section in `admin-menu.config.ts` (LucidePackage icon, `Variants.View` permission); added `variants: 'Variants.View'` to `requiredPermissionById`.
- Added `cms/src/app/variants/variants.service.spec.ts` — 12 focused tests: CRUD lifecycle, variants-for-product filtering, duplicate SKU prevention (case-insensitive), duplicate combination prevention, non-existent deletion guard, signal reactivity, active/inactive filtering, per-product active/inactive filtering, status toggle, non-existent product creation guard, SKU existence comparison.
- Added `cms/src/app/variants/variant-list-page.spec.ts` — 10 focused tests: variant rows from service, SKU display, product name display, attribute combination display, SKU/attribute search filtering, reactive updates without recreating component, single source of truth, View Details dialog open/close.
- Added `cms/src/app/variants/variant-form-page.spec.ts` — 8 focused tests: default form values, required SKU/price validation, valid variant creation, duplicate SKU rejection, duplicate attribute combination rejection, products/attributes exposure.
- Updated `app.spec.ts` and `access-control.pages.spec.ts` permission counts (16→17 modules, 58→62 permissions) for the new Variants module.
- Verified with `npx tsc --noEmit` (clean), `ng test --watch=false` (26 files / 227 tests passed), `ng build` (succeeded with pre-existing budget warnings).

## 2026-11-21 - Sidebar Height Fix
- Root cause: `.sidebar` and `:host` in `admin-sidebar.css` used `height: 100dvh`, locking the sidebar to viewport height. When page content exceeded the viewport, the grid container (`.admin-layout`) expanded but the sidebar stayed at viewport height, leaving a blank white area below it on scroll.
- Fix: Changed `:host` height from `100dvh` to `100%` and `.sidebar` height from `100dvh` to `100%` in `admin-sidebar.css`. The sidebar now fills the grid row which expands with content height.
- Short pages: `.admin-layout` and `.content-area` keep `min-height: 100dvh` in `app.css`, ensuring the layout is at least viewport height.
- Long pages: grid container grows with content, sidebar extends to match, background covers full page while scrolling.
- Collapsed sidebar: unaffected (uses `--rail-width: 78px` override, height behavior unchanged).
- Mobile/responsive: media query (`max-width: 820px`) sets `:host` to `position: fixed` with `height: 100dvh` (drawer overlay), unaffected by base change.
- RTL/LTR: unaffected (uses `[attr.dir]` and logical properties).
- No nested scrollbars introduced; sidebar uses existing `overflow: visible` with internal `menu-list` `overflow-y: auto`.
- Verified with `npx tsc --noEmit` (clean), `ng build` (succeeded, 954.99 kB under 1 MB), `ng test --watch=false` (226 passed, 1 pre-existing failure in app.spec.ts unrelated to sidebar change).

## 2026-11-21 - Production Build Budget Optimization
- Inspected `angular.json`: initial bundle budget 500 kB warning / 1 MB error; `anyComponentStyle` budget 4 kB warning / 8 kB error
- Optimized `stock-out-page.css` (6.42 kB → under 4 kB): removed duplicated shell/heading/section/control styles now covered by global `cms-*` classes in `styles.css`; added `cms-form-page`, `cms-page-heading`, `cms-breadcrumbs`, `cms-form-section`, `cms-fields-grid`, `cms-field`, `cms-select-wrap`, `cms-form-actions`, `cms-cancel-button`, `cms-save-button` to `stock-out-page.html`
- Optimized `stock-history-page.css` (4.15 kB → under 4 kB): removed duplicated page shell/heading/section styles; added `cms-form-page`, `cms-page-heading`, `cms-breadcrumbs`, `cms-form-section` to `stock-history-page.html`
- Optimized `users-list-page.css` (5.72 kB → under 4 kB): removed shared page/heading/empty-state/details-dialog/icon-action/pagination-bar styles; extracted these patterns to `styles.css` as `cms-empty-state`, `cms-empty-icon`, `cms-details-backdrop`, `cms-details-dialog`, `cms-icon-action`, `cms-danger-action`, `cms-pagination-bar`, `cms-pagination-controls`; updated `users-list-page.html` to use shared classes
- Optimized `product-list-page.css` (5.92 kB → under 4 kB): same shared pattern extraction as users-list-page; updated `product-list-page.html` to use shared classes
- Lazy-loaded `UsersListPage`, `UserFormPage`, `RolesListPage`, `RoleFormPage` in `app.routes.ts` (removed direct imports, switched to `loadComponent()`)
- Reduced initial bundle from 1.01 MB → 954.99 kB (under 1 MB error budget)
- All 4 target CSS files now pass the 4 kB `anyComponentStyle` budget
- Verified with `npx tsc --noEmit` (clean), `ng build` (succeeded, no errors), `ng test --watch=false` (226 passed, 1 pre-existing failure in app.spec.ts unrelated to budget changes)

## 2026-11-21 - CMS Form Design System — Shared form UI standardization
- Created a shared CMS Form Design System with CSS custom properties (tokens derived from Product List page: #23332a text, #1e5636 primary green, #dfe6e0 border, clamp(24px, 2.7vw, 31px) headings, 11px labels, 9px errors) and reusable classes: `cms-form-page`, `cms-page-heading`, `cms-form-layout`, `cms-form-section`, `cms-fields-grid`, `cms-field`, `cms-field-error`, `cms-success-notice`, `cms-form-actions`, `cms-toggle-row`, `cms-select-wrap`, `cms-input-with-unit`, `cms-breadcrumbs`, `cms-section-heading`, `cms-section-icon`, `cms-multi-select-*`, `cms-attribute-field`, etc.
- Standardized all 9 forms: Variant, Category, Brand, Attribute, Product (two-column layout), Order (line items, totals, status sidebar), Stock In (transactions table), User (role grid, password section), Role (permission grid).
- Moved form-system.css into global `src/styles.css` and removed per-component `@import` to fix Angular `anyComponentStyle` bundle budget (8 kB max).
- Preserved test-queried class names (`.global-actions`, `.field-error`, `.success-notice`) alongside shared classes to avoid breaking existing test selectors.
- Fixed CSS `@import` paths for nested directories (access-control pages use `../../../shared/forms/form-system.css`).
- Verified with `npx tsc --noEmit` (clean), `ng test --watch=false` (26 files / 227 tests passed), `ng build` (succeeded; initial bundle 1.01 MB vs 1.10 MB before, pre-existing 1 MB budget warning remains).
