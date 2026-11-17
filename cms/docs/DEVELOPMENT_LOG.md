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
