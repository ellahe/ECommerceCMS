# TODO

## Inventory
- [x] Add localized stock overview cards and product stock table.
- [x] Add name/SKU search and category/status filters.
- [x] Derive in-stock, low-stock, and out-of-stock states from local product inventory.
- [x] Add stock-in workflow (form, validation, transaction recording, stock increase).
- [x] Add stock-out and stock-history workflows.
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

## Product Attributes
- [x] Add Attribute model (AttributeType, AttributeValue, Attribute, AttributeDraft) to product.models.ts.
- [x] Add AttributesService with signal-based CRUD (getById, create, update, delete, nameExists, setActive, activeAttributes, inactiveAttributes).
- [x] Add attribute value management (addValue, updateValue, deleteValue, valueExists).
- [x] Add deletion protection when products reference the attribute via product.attributes.
- [x] Add AttributeListPage (search, type/values/product count columns, view details dialog, create/edit/delete actions).
- [x] Add AttributeFormPage (create/edit form with localized name fields, name uniqueness validation, type select, attribute value add/edit/delete, duplicate value prevention).
- [x] Add routes (/products/attributes, /products/attributes/add, /products/attributes/:id/edit).
- [x] Add localized copy keys (en/fa/de).
- [x] Add Attributes permissions (Attributes.View, Attributes.Create, Attributes.Edit, Attributes.Delete).
- [x] Integrate attributes into AddProductPage (attribute value assignment on product create/edit).
- [x] Add component tests for attributes service.
- [x] Add component tests for attribute list page.
- [x] Add component tests for attribute form page.

## Product Variants
- [x] Add Variant / VariantDraft / VariantAttributeValue models to product.models.ts.
- [x] Add PRODUCT_VARIANTS mock data (5 variants across product-001 and product-002) to product-mock-data.ts.
- [x] Add VariantsService with signal-based CRUD (getById, create, update, delete, setActive, activeVariants, inactiveVariants, variantsForProduct), SKU uniqueness per product, duplicate attribute-combination detection, and product-existence validation.
- [x] Add VariantListPage (search, SKU/product/attributes/price/stock/status columns, view/edit/delete actions, pagination, empty state, confirm-delete dialog, details dialog, RTL support).
- [x] Add VariantFormPage (create/edit form with Reactive Forms, product selection, SKU + uniqueness/combination validation, prices, per-product attribute value inputs, inventory fields, isActive toggle, success notification).
- [x] Add routes (/products/variants, /products/variants/add, /products/variants/:id/edit).
- [x] Add localized copy keys (en/fa/de).
- [x] Add Variants permissions (Variants.View, Variants.Create, Variants.Edit, Variants.Delete).
- [x] Add Variants menu item under Products section (LucidePackage icon, Variants.View permission).
- [x] Add component tests for variants service (12 tests).
- [x] Add component tests for variant list page (10 tests).
- [x] Add component tests for variant form page (8 tests).
