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
- [x] Add CategoryListPage (search, create, edit, delete, table).
- [x] Add CategoryFormPage (create/edit form with name uniqueness validation).
- [x] Add routes (/products/categories, /products/categories/:id/edit).
- [x] Add localized copy keys (en/fa/de).
- [x] Add component tests for categories service.
- [x] Add component tests for product-list-page category reactivity.
- [x] Add component tests for category list page.
- [x] Add component tests for list and form pages.
- [x] Wire CategoriesService into ProductListPage category name resolution.

## Brands
- [x] Add BrandsService with signal-based CRUD (getById, create, update, delete, nameExists, setActive, activeBrands, inactiveBrands).
- [x] Add BrandListPage (search, status filter, product count column, view details dialog, create/edit/delete actions).
- [x] Add BrandFormPage (create/edit form with localized name fields, name uniqueness validation, optional description/logo URL, isActive toggle).
- [x] Add routes (/products/brands, /products/brands/add, /products/brands/:id/edit).
- [x] Add localized copy keys (en/fa/de).
- [x] Add component tests for brands service.
- [x] Add component tests for brand list page.
- [x] Add component tests for brand form page.
