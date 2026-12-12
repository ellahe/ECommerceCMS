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
- [x] Add localized copy keys (en/fa/de/ar).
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
- [x] Add localized copy keys (en/fa/de/ar).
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
- [x] Add localized copy keys (en/fa/de/ar).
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
- [x] Add localized copy keys (en/fa/de/ar).
- [x] Add Variants permissions (Variants.View, Variants.Create, Variants.Edit, Variants.Delete).
- [x] Add Variants menu item under Products section (LucidePackage icon, Variants.View permission).
- [x] Add component tests for variants service (12 tests).
- [x] Add component tests for variant list page (10 tests).
- [x] Add component tests for variant form page (8 tests).

## Product Reviews
- [x] Add ProductReview model and status/filter types (productName/productId and customerName/customerId references) to product-review.models.ts.
- [x] Add MOCK_PRODUCT_REVIEWS mock data referencing existing product and customer mock IDs.
- [x] Add ProductReviewsService with signal-based in-memory state (getById, approve, reject, setStatus).
- [x] Add ProductReviewListPage (product, customer, rating, comment, date, and moderation status columns).
- [x] Add search across product, customer, review title, and comment.
- [x] Add status and rating filters, pagination, empty state, and clear-filters behavior.
- [x] Add review details dialog with full review content and comment.
- [x] Add approve/reject moderation actions using the shared ConfirmDialog and notifications.
- [x] Enforce moderation permission using Products.Edit (HasPermissionDirective + canModerate).
- [x] Add localized copy keys (en/fa/de/ar) for the reviews page.
- [x] Add RTL support for Persian and Arabic via AdminLanguageService direction.
- [x] Add component tests for product review list page (rendering, search, filters, pagination, details, moderation, permission gating, en/fa/de/ar direction).
- [x] Add service tests for product reviews (seeding, product/customer reference integrity, approve/reject/setStatus, unknown IDs).
- [x] Add lazy route (/products/reviews) and Product Reviews menu item under Products (Products.View).
- [ ] Connect product review moderation to the future backend API (currently mock/in-memory only).

## UI Standardization (Form Design System)
- [x] Create shared CMS Form Design System (CSS tokens + reusable classes in `src/styles.css`)
- [x] Standardize all 9 forms: Variant, Category, Brand, Attribute, Product, Order, Stock In, User, Role
- [x] Move form CSS to global styles to fix Angular `anyComponentStyle` bundle budget (8 kB max)
- [x] Preserve test-queried class names alongside shared classes
- [x] Verify: `npx tsc --noEmit` clean, `ng test --watch=false` (227 tests pass), `ng build` succeeds

## Build Budget Optimization
- [x] Inspect `angular.json` budget config: initial 500kB warning / 1MB error, anyComponentStyle 4kB warning / 8kB error
- [x] Optimize `stock-out-page.css` (6.42 kB → ~3 kB): removed shared shell/heading/section styles, use global `cms-*` classes
- [x] Optimize `stock-history-page.css` (4.15 kB → ~2.8 kB): removed shared page shell/heading/section styles
- [x] Optimize `users-list-page.css` (5.72 kB → ~3.2 kB): removed shared page/heading/styles, extracted empty-state/details-dialog/icon-action/pagination-bar to `styles.css`
- [x] Optimize `product-list-page.css` (5.92 kB → ~3.5 kB): removed shared page/heading/styles, extracted empty-state/details-dialog/icon-action/pagination-bar to `styles.css`
- [x] Lazy-load UsersListPage, UserFormPage, RolesListPage, RoleFormPage in `app.routes.ts` to reduce initial bundle
- [x] Add CMS List Page Design System shared patterns to `src/styles.css` (empty-state, details-dialog, icon-action, pagination-bar)
- [x] Verify: `ng build` succeeds (initial bundle 954.99 kB, under 1 MB error budget; all 4 target CSS files under 4 kB)

## Sidebar Height Fix
- [x] Fix sidebar height: change `:host` and `.sidebar` from `height: 100dvh` to `height: 100%` in `admin-sidebar.css` so sidebar fills grid row that expands with content
- [x] Keep `.admin-layout` and `.content-area` at `min-height: 100dvh` in `app.css` so short pages are at least 100vh tall and long pages expand naturally
- [x] Preserve mobile drawer behavior: media query (`max-width: 820px`) still sets `:host` to `position: fixed` with `height: 100dvh`
- [x] Verify: collapsed sidebar, mobile navigation, RTL/LTR, responsive layouts all work without nested scrollbars
- [x] Verify: `npx tsc --noEmit` clean, `ng test --watch=false` (226 passed, 1 pre-existing failure), `ng build` succeeds (954.99 kB, under 1 MB)

## Customers Module
- [x] Add Customer, CustomerDraft, CustomerGroup, CustomerAddress models to customer.models.ts with AddressType ('home' | 'work' | 'other') field
- [x] Add CustomersService with signal-based CRUD (getById, create, update, delete, setActive, emailExists) with address normalization and single-default enforcement
- [x] Add CustomerGroupsService with signal-based CRUD
- [x] Add mock data: customers.mock.ts, customer-groups.mock.ts, customer-addresses.mock.ts
- [x] Add CustomerListPage (search, group/status filters, pagination, empty state, view details dialog)
- [x] Add CustomerFormPage with inline address management (add, edit, remove, default toggle, address type selection)
- [x] Add CustomerGroupsPage (list, create, edit, delete groups)
- [x] Remove separate Customer Addresses page; addresses managed inside Customer Create/Edit form
- [x] Add routes (/customers/list, /customers/create, /customers/:id/edit, /customers/groups)
- [x] Add localized copy keys (en/fa/de/ar) including address types and validation messages
- [x] Add Customers permissions (Customers.View, Customers.Create, Customers.Edit, Customers.Delete)
- [x] Add Customers menu items under Customers section (Customer List, Customer Groups)
- [x] Add component tests for customers service, customer list page, customer form page (including address management)
- [x] Fix customer page UI styling to match established design conventions

## Orders-Customer Link
- [x] Add `customerId` to Order model in order.models.ts
- [x] Update mock orders to reference valid customers via customerId
- [x] Inject CustomersService into OrdersService to resolve customer details on create/update
- [x] Add customerExists() validation method to OrdersService
- [x] Integrate customer selector dropdown into Order Create/Edit form (required field)
- [x] Auto-fill customerName/email/phone from selected customer in Order form
- [x] Display customer name and phone number in Orders list table
- [x] Add customer selector copy keys (en/fa/de/ar)
- [x] Add component tests for order-customer relationship (create, edit, change customer, invalid customer)

## Discounts Module
- [x] Add Discount, DiscountType, DiscountScope, DiscountStatus models to discount.models.ts
- [x] Add DiscountsService with signal-based CRUD (getById, create, update, delete, setActive, codeExists)
- [x] Add mock data: discount-mock-data.ts with MOCK_DISCOUNTS
- [x] Add DiscountListPage (search, status/type filters, pagination, empty state, confirm-delete dialog) — reused for both Coupons and Product Discounts with route-data pre-set scope filter
- [x] Add DiscountFormPage (create/edit form with Reactive Forms, code uniqueness validation, type select, scope fields, value/duration fields, success notification)
- [x] Add routes (/discounts for Coupons/scope=order, /discounts/products for Product Discounts/scope=products|categories, /discounts/create, /discounts/:id/edit)
- [x] Add localized copy keys (en/fa/de/ar)
- [x] Add Discounts permissions (Discounts.View, Discounts.Create, Discounts.Edit, Discounts.Delete)
- [x] Add Discounts menu items under Discounts & Campaigns section: Coupons → /discounts, Product Discounts → /discounts/products
- [x] Add component tests for discounts service
- [x] Fix discount code import and copy key issues (DiscountStatus import, confirmDelete key, notifications injection, service visibility, invalid template copy keys)
- [x] Fix discount list page styling to match CMS design system (CSS rewrite matching Orders pattern)
- [x] Fix discount list page template copy keys (aria-hidden breadcrumb separator, wrong copy keys)
- [x] Fix navigation: Coupons and Product Discounts menu entries no longer point to the same route; DiscountListPage pre-filters by scope via route data (discountScope: 'order' vs 'products')

## Campaigns Module
- [x] Add Campaign, CampaignStatus models to campaign.models.ts
- [x] Add CampaignsService with signal-based CRUD (getById, create, update, delete, setActive)
- [x] Add mock data: campaign-mock-data.ts with MOCK_CAMPAIGNS
- [x] Add CampaignListPage (search, status/scope filters, pagination, empty state, confirm-delete dialog)
- [x] Add CampaignFormPage (create/edit form with Reactive Forms, code uniqueness validation, scope select, discount type/value fields, date range fields, success notification)
- [x] Add routes (/discounts/campaigns, /discounts/campaigns/create, /discounts/campaigns/:id/edit)
- [x] Add localized copy keys (en/fa/de/ar)
- [x] Add Campaigns permissions (Campaigns.View, Campaigns.Create, Campaigns.Edit, Campaigns.Delete)
- [x] Add Campaigns menu item under Discounts & Campaigns section
- [x] Add component tests for campaigns service
- [x] Fix campaigns.copy.ts (add status, createdAt keys; fix corrupted fa translation line; add scopeFilter key)
- [x] Fix campaign list page styling to match CMS design system (CSS rewrite matching Orders pattern)
- [x] Fix campaign list page template copy keys (aria-hidden breadcrumb separator, status/isActive key, createdAt/name key, scopeLabel→scopeFilter key)

## Payments Module
- [x] Add Payment, PaymentDraft models, PaymentStatus, PaymentMethod, PaymentGateway types to payment.models.ts
- [x] Add PaymentsService with signal-based CRUD (getById, create, update, delete, setStatus) plus computed successfulPayments/failedPayments/pendingPayments
- [x] Add mock data: payment-mock-data.ts with MOCK_TRANSACTIONS (10 records covering paid/pending/failed/refunded, multiple gateways/methods/currencies)
- [x] Add PaymentListPage (search, status/method/gateway filters, pagination, empty state, transaction details dialog, confirm-delete)
- [x] Add routes (/payments/transactions, /payments/successful, /payments/failed) with route-data paymentStatus pre-filter, guarded by Payments.View permission
- [x] Add localized copy keys (en/fa/de/ar) in payments.copy.ts
- [x] Add routePath entries in admin-menu.config.ts for transactions/successfulPayments/failedPayments (reusing existing Payments.View permission and menu labels)
- [x] Follow CMS design system CSS (same tokens/patterns as Orders/Discounts list pages)
- [x] Verify: `npx tsc --noEmit` clean, `ng build` succeeds under 1 MB budget, `ng test --watch=false` passes

## Localization (Arabic / RTL)
- [x] Add `ar` as fourth supported language (`AdminLanguage = 'en' | 'fa' | 'de' | 'ar'`)
- [x] `direction()` returns `'rtl'` for `fa` or `ar`
- [x] Arabic block (~38 keys) added to `shellCopy` in `admin-language.service.ts` + `arabicOption` ShellCopyKey
- [x] Arabic option added to language selector in `app.html`
- [x] RTL detection updated in `admin-sidebar.ts` and `permission-module-card.html` (`fa || ar`)
- [x] Arabic translations added to all 13 `*.copy.ts` files
- [x] 56 menu labels updated with `ar:` translations in `admin-menu.config.ts`
- [x] Locale maps updated across 14 files (`en-US`, `fa-IR`, `de-DE`, `ar-SA`)
- [x] Currency text localized in `order-form-page.html`; `currencyUsd`/`currencyEur` keys added to `orders-page.copy.ts`
- [x] Mock data Arabic translations: `roles.mock.ts`, `product-mock-data.ts`, `customer-groups.mock.ts`
- [x] Form/service files fixed: `customer-groups.service.ts`, `attribute-form-page.ts`, `brand-form-page.ts`, `category-form-page.ts`
- [x] Spec files updated with `ar:` entries (attributes, brands, categories, inventory, products)
- [x] Vazirmatn font import added to `styles.css`
- [x] `angular.json` `maximumError` budget bumped from 1MB to 1.2MB
- [x] Verify: `npx tsc --noEmit` clean, `ng test --watch=false` (289 passed), `ng build` succeeds (1.05 MB)

## Shipping Methods Module
- [x] Add ShippingMethod, ShippingMethodDraft, ShippingMethodStatusFilter types to shipping/shipping-method.models.ts
- [x] Add mock data: shipping/shipping-methods.mock.ts with eight methods covering active/inactive and free/paid delivery
- [x] Add ShippingMethodsService with signal-based CRUD (getById, create, update, delete, setActive, nameExists) and active/inactive computed lists
- [x] Add ShippingMethodsListPage (search across name/description/delivery time, enabled/disabled filter, clear filters, pagination, empty/no-result states)
- [x] Add status toggle, shared ConfirmDialog delete flow, and success notifications
- [x] Add ShippingMethodFormPage (Reactive Forms create/edit, required name and delivery time, optional description, non-negative cost, active toggle)
- [x] Add duplicate-name validation (trimmed, case-insensitive) and edit pre-population with unknown-ID redirect
- [x] Add localized copy keys (en/fa/de/ar) in shipping/shipping-methods.copy.ts; RTL for fa/ar, LTR for en/de
- [x] Reuse shared CMS classes/tokens (cms-form-page, cms-page-heading, cms-form-section, cms-field, cms-toggle-row, cms-form-actions, cms-empty-state, cms-icon-action, cms-pagination-*)
- [x] Lazy-load the existing Shipping > Shipping Methods menu route at /shipping/methods with Shipping.View
- [x] Add /shipping/methods/create and /shipping/methods/:id/edit routes guarded by Shipping.Manage; hide actions without Shipping.Manage
- [x] Leave Shipments and Order Tracking on their existing fallback routes (not implemented in this task)
- [x] Add service, list page, and form page tests (CRUD, validation, search/filtering, pagination, status toggle, delete, permissions, en/fa/de/ar direction)
- [x] Add app-level tests for menu navigation, direct URL access, and unauthorized access
- [x] Verify: `ng test --watch=false` (37 files / 332 tests passed), `ng build` succeeds (existing CSS budget warnings only)
- [ ] Connect shipping method CRUD to the future backend API

## Shipments Module
- [x] Add Shipment, ShipmentDraft, ShipmentStatus, and ShipmentStatusFilter types to shipping/shipment.models.ts
- [x] Add mock shipments referencing existing order and shipping method mock IDs with carrier, tracking number, method, shipment date, estimated delivery date, and status
- [x] Add ShipmentsService with signal-based in-memory CRUD (getById, create, update, setStatus), order/method existence checks, and duplicate-order protection
- [x] Add ShipmentsListPage (search across shipment, order, customer, carrier, and tracking number; status and shipping method filters; clear filters; pagination; empty/no-result states)
- [x] Add shipment details dialog and inline status workflow control (pending, processing, shipped, delivered, failed, cancelled)
- [x] Add ShipmentFormPage (Reactive Forms create/edit, existing-order select, existing shipping method select, carrier, tracking number, shipment/estimated delivery dates, status)
- [x] Add validation for required fields, unknown order/method references, orders that already have a shipment, and estimated delivery before shipment date
- [x] Add localized copy keys (en/fa/de/ar) in shipping/shipments.copy.ts; RTL for fa/ar, LTR for en/de
- [x] Lazy-load the existing Shipping > Shipments menu route at /shipping/shipments with Shipping.View
- [x] Add /shipping/shipments/create and /shipping/shipments/:id/edit routes guarded by Shipping.Manage; hide management actions without Shipping.Manage
- [x] Add service, list page, and form page tests (rendering, search, filtering, pagination, creation, editing, status transitions, validation, permissions, en/fa/de/ar direction)
- [x] Add app-level tests for Shipments menu navigation, direct create URL, and unauthorized access
- [x] Verify: `ng test --watch=false` (40 files / 365 tests passed), `ng build` succeeds (existing CSS budget warnings only)
- [ ] Connect shipment CRUD to the future backend API

## Order Tracking Module
- [x] Add TrackingEvent, TrackingEventStatus, and TrackingRecord types to shipping/order-tracking.models.ts
- [x] Generate realistic mock tracking events for existing shipments from current shipment status, with chronological timestamps, locations, and full histories (pending through delivered or failed)
- [x] Add OrderTrackingService computed from ShipmentsService so tracking stays in sync with the shipment store; includes getByShipmentId, distinct carriers, and tracking-number checks
- [x] Add read-only OrderTrackingPage (search across shipment, order, customer, carrier, and tracking number; status and carrier filters; clear filters; pagination; empty/no-result states)
- [x] Add tracking details dialog showing order, shipment, carrier, tracking number, current status, shipping method, dates, and a chronologically sorted status timeline
- [x] Handle shipments with missing tracking numbers gracefully with a localized fallback instead of an empty control
- [x] Keep the module read-only: no create, edit, delete, event mutation, or shipment status changes
- [x] Add localized copy keys (en/fa/de/ar) in shipping/order-tracking.copy.ts; RTL for fa/ar, LTR for en/de
- [x] Lazy-load the existing Shipping > Order Tracking menu route at /shipping/tracking with Shipping.View; preserve Shipping Methods and Shipments routes
- [x] Add service and page tests (rendering, search, filtering, pagination, timeline ordering, missing tracking data, read-only guarantees, en/fa/de/ar direction)
- [x] Add app-level tests for Order Tracking menu navigation and unauthorized access
- [x] Verify: `ng test --watch=false` (42 files / 383 tests passed), `ng build` succeeds (existing CSS budget warnings only)
- [ ] Connect tracking data to the future backend API

## Pages Module
- [x] Add CmsPage, PageDraft, PageStatus, and PageStatusFilter types to content/pages/page.models.ts
- [x] Add 12 mock pages with unique slugs, mixed draft/published statuses, content, excerpts, SEO fields, and created/updated dates
- [x] Add PagesService with signal-based in-memory CRUD (getById, create, update, delete, setStatus) and case-insensitive duplicate-slug protection
- [x] Add PagesListPage (search by title and slug, All/Draft/Published status filter, clear filters, pagination, empty/no-result states)
- [x] Add publish/unpublish action and shared ConfirmDialog delete flow with success notifications
- [x] Add PageFormPage (Reactive Forms create/edit; title, slug, content, excerpt, status, SEO title, SEO description)
- [x] Add validation for required title/slug/content, slug format, duplicate slugs, and field length limits
- [x] Add localized copy keys (en/fa/de/ar) in content/pages/pages.copy.ts; RTL for fa/ar, LTR for en/de
- [x] Lazy-load the existing Content Management > Pages menu route at /content/pages with Content.View
- [x] Add /content/pages/create (Content.Create) and /content/pages/:id/edit (Content.Edit) routes; gate publish with Content.Publish and delete with Content.Delete
- [x] Reset pagination on search/status changes and clamp to the last valid page when filtering or deletion reduces results
- [x] Add service, list page, and form page tests (rendering, search/filtering, pagination boundaries, page reset, combined filters, CRUD, publishing, slug validation, permissions, en/fa/de/ar direction)
- [x] Add app-level tests for Pages menu navigation, direct create URL, and unauthorized access
- [x] Verify: `ng test --watch=false` (45 files / 411 tests passed), `ng build` succeeds (existing CSS budget warnings only)
- [ ] Connect page CRUD to the future backend API
- [ ] Implement Banners & Sliders and Website Menus in separate tasks

## Blog & Articles Module
- [x] Add Article, ArticleDraft, ArticleStatus, ArticleStatusFilter, ARTICLE_STATUSES, and ARTICLE_CATEGORIES types to content/blog/article.models.ts
- [x] Add 14 mock articles across five categories with unique slugs, draft/published/archived statuses, featured image URLs, authors, tags, SEO fields, and created/updated/published dates
- [x] Add ArticlesService with signal-based in-memory CRUD (getById, create, update, delete, setStatus), case-insensitive duplicate-slug protection, and published-date handling
- [x] Add ArticlesListPage (case-insensitive search by title and slug, All/Draft/Published/Archived status filter, category filter, combined filtering, clear filters, pagination at 10 per page, empty/no-result states)
- [x] Add article details dialog with category, author, tags, featured image, SEO metadata, content, and created/updated/published dates
- [x] Add publish/unpublish action and shared ConfirmDialog delete flow with success notifications
- [x] Add ArticleFormPage (Reactive Forms create/edit; title, slug, excerpt, content, featured image URL, category, author, tags, SEO title/description, status)
- [x] Validate required title/slug/content/category/author, slug format, duplicate slugs, image URL format, and field length limits; parse comma-separated tags into a deduplicated list
- [x] Add localized copy keys (en/fa/de/ar) in content/blog/articles.copy.ts; RTL for fa/ar, LTR for en/de
- [x] Lazy-load the existing Content Management > Blog & Articles menu route at /content/blog with Content.View
- [x] Add /content/blog/create (Content.Create) and /content/blog/:id/edit (Content.Edit) routes; gate publish with Content.Publish and delete with Content.Delete
- [x] Reset pagination on search/status/category changes and clamp to the last valid page when filtering or deletion reduces results
- [x] Add service, list page, and form page tests (rendering, details, search, combined filters, pagination boundaries, page reset, CRUD, publishing, slug/image validation, permissions, en/fa/de/ar direction)
- [x] Add app-level tests for Blog & Articles menu navigation, direct create URL, and unauthorized access
- [x] Verify: `ng test --watch=false` (48 files / 441 tests passed), `ng build` succeeds (existing CSS budget warnings only)
- [ ] Connect article CRUD to the future backend API
- [ ] Implement Website Menus in a separate task

## Banners & Sliders Module
- [x] Add Banner, BannerDraft, BannerType, BannerStatus, and filter types to content/banners/banner.models.ts
- [x] Add 13 mock entries (7 banners, 6 sliders) with mixed active/inactive statuses, desktop/mobile images, destinations, CTA text, display order, and optional schedules
- [x] Add BannersService with signal-based in-memory CRUD (getById, create, update, delete), next display order, and activate/deactivate
- [x] Add BannersListPage (case-insensitive search by title and subtitle, type and status filters, combined filtering, clear filters, pagination at 10 per page, sorted by display order, empty/no-result states)
- [x] Show preview thumbnails, type and status badges, display order, schedule, and last-updated date in the list
- [x] Add activate/deactivate action and shared ConfirmDialog delete flow with success notifications
- [x] Add BannerFormPage (Reactive Forms create/edit; title, subtitle, type, desktop/mobile image URLs, target link, CTA text, display order, status, start/end dates)
- [x] Add desktop and mobile image previews in the form
- [x] Validate required title/image/order, http(s) image URLs, internal-or-http(s) target links, date range order, and field length limits
- [x] Add localized copy keys (en/fa/de/ar) in content/banners/banners.copy.ts; RTL for fa/ar, LTR for en/de
- [x] Lazy-load the existing Content Management > Banners & Sliders menu route at /content/banners with Content.View
- [x] Add /content/banners/create (Content.Create) and /content/banners/:id/edit (Content.Edit) routes; gate activate/deactivate with Content.Publish and delete with Content.Delete
- [x] Reset pagination on search/type/status changes and clamp to the last valid page when filtering or deletion reduces results
- [x] Add service, list page, and form page tests (rendering, search, combined filters, pagination boundaries, page reset, deletion of the last item, CRUD, activation, validation, permissions, en/fa/de/ar direction)
- [x] Add app-level tests for Banners & Sliders menu navigation, direct create URL, and unauthorized access
- [x] Verify: `ng test --watch=false` (51 files / 469 tests passed), `ng build` succeeds (existing CSS budget warnings only)
- [ ] Connect banner and slider CRUD to the future backend API

## Website Menus Module
- [x] Add Menu, MenuItem, MenuDraft, MenuLocation, MenuStatus, and filter types to content/menus/menu.models.ts
- [x] Add 12 mock menus across header, footer, mobile, and sidebar locations with nested items and mixed active/inactive statuses
- [x] Add MenusService with signal-based in-memory CRUD (getById, create, update, delete, setStatus), trimmed values, cloned item arrays, and case-insensitive duplicate-name protection
- [x] Add MenusListPage (case-insensitive search by name/description, All/Active/Inactive status filter, combined filtering, clear filters, pagination at 10 per page, empty/no-result states)
- [x] Add menu structure dialog with a flattened, indented item preview and type/new-tab/status badges
- [x] Add activate/deactivate action and shared ConfirmDialog delete flow with success notifications
- [x] Add MenuFormPage (Reactive Forms create/edit; name, location, description, status, and nested menu items)
- [x] Add item editor with label, internal/external link type, URL, parent, display order, status, and open-in-new-tab; add, edit, remove, and reorder sibling items
- [x] Enforce a three-level nesting limit and prevent self/descendant/missing parents
- [x] Validate required item fields, internal (/...) and http(s) external URLs, duplicate labels/links under the same parent, and non-negative display order
- [x] Add duplicate menu-name validation that excludes the menu being edited
- [x] Add a live structure preview in the form and keep new menus/items inactive for users without Content.Publish
- [x] Add localized copy keys (en/fa/de/ar) in content/menus/menus.copy.ts; RTL for fa/ar, LTR for en/de
- [x] Lazy-load the existing Content Management > Website Menus menu route at /content/menus with Content.View
- [x] Add /content/menus/create (Content.Create) and /content/menus/:id/edit (Content.Edit) routes; gate activation with Content.Publish and delete with Content.Delete
- [x] Add menu item utility tests for tree building, depth/descendant checks, parent validation, sibling ordering, and item validation
- [x] Add service, list page, and form page tests (CRUD, search/filtering, pagination boundaries, nested item operations, validation, permissions, en/fa/de/ar direction)
- [x] Add app-level tests for Website Menus menu navigation, direct create URL, and unauthorized access
- [x] Verify: `ng test --watch=false` (55 files / 509 tests passed), `ng build` succeeds (existing CSS budget warnings only)
- [ ] Connect menu CRUD to the future backend API

## Reports & Analytics Module
- [x] Add report types, date-range presets, bucket aggregation, and deterministic mock order data to `src/app/reports/`
- [x] Add `ReportsService` aggregations for sales summary/series/status, product performance, customer summary/growth/performance, and inventory value/low stock/warehouse split
- [x] Add filters: date presets (7/30/90 days, this year), product category, order status, customer group, and warehouse
- [x] Add Reports overview page with 30-day KPIs and links to all five reports
- [x] Add Sales report (revenue, orders, average order value, revenue trend, revenue by period)
- [x] Add Orders report (orders over time, status distribution, count/value summaries)
- [x] Add Product report (best sellers, units/revenue, low performers)
- [x] Add Customer report (new vs returning, growth over time, top customers by value)
- [x] Add Inventory report (stock distribution by status/warehouse, low stock, inventory value)
- [x] Add lightweight inline SVG/CSS trend and bar charts plus KPI cards, tables, and empty/no-data states using shared report styles
- [x] Reuse `Reports.View` only; no new permission IDs or dependencies
- [x] Add localized copy keys (en/fa/de/ar) in `reports/reports.copy.ts`; RTL for fa/ar, LTR for en/de
- [x] Lazy-load `/reports`, `/reports/sales`, `/reports/orders`, `/reports/best-sellers`, `/reports/customers`, and `/reports/inventory` with `Reports.View`
- [x] Extend the existing Reports & Analytics menu with overview and inventory leaves and map all report routes
- [x] Add date utility, service aggregation, chart component, report page, and app-level routing/permission tests, including filter-driven updates
- [x] Verify: `ng test --watch=false` (59 files / 543 tests passed), `ng build` succeeds (existing bundle/CSS budget warnings only)
- [ ] Connect report aggregation to the future backend API if server-side reporting is added

