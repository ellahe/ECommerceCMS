# Development Log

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
