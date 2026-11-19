# TODO

## Inventory
- [x] Add localized stock overview cards and product stock table.
- [x] Add name/SKU search and category/status filters.
- [x] Derive in-stock, low-stock, and out-of-stock states from local product inventory.
- [x] Add stock-in workflow (form, validation, transaction recording, stock increase).
- [ ] Add stock-out and stock-history workflows.
- [ ] Connect inventory operations to the future backend API.

## Product Categories
- [x] Add CategoriesService with signal-based CRUD (getById, create, update, delete, nameExists).
- [x] Integrate CategoriesService into ProductListPage, AddProductPage, StockOverviewPage (single source of truth for category data).
- [ ] Add CategoryListPage (search, create, edit, delete, table).
- [ ] Add CategoryFormPage (create/edit form with name uniqueness validation).
- [ ] Add routes (/products/categories, /products/categories/:id/edit).
- [ ] Add localized copy keys (en/fa/de).
- [x] Add component tests for categories service.
- [x] Add component tests for product-list-page category reactivity.
- [ ] Add component tests for category list page.
- [ ] Add CategoryFormPage (create/edit form with name uniqueness validation).
- [ ] Add component tests for list and form pages.
- [ ] Wire CategoriesService into ProductListPage category name resolution.
