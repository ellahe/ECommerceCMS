# E-Commerce CMS - Frontend TODO

## Project Direction

- Focus exclusively on completing the Angular frontend.
- Use mock data and in-memory state.
- Backend and API integration are out of scope for now.
- Preserve the existing UI design.
- Complete one feature at a time and test it before moving on.

## Phase 1 - Product Management

### Product Categories (Current Priority)
- [ ] Create category models and mock data.
- [ ] Implement CategoriesService using Angular Signals.
- [ ] Implement categories list page.
- [ ] Add search and filtering.
- [ ] Add category creation.
- [ ] Add category editing.
- [ ] Add category deletion with confirmation.
- [ ] Support active/inactive status.
- [ ] Support parent and child categories.
- [ ] Add form validation.
- [ ] Add empty and no-result states.
- [ ] Add unit tests.

### Brands
- [ ] Implement brand management.
- [ ] Add create, edit and delete operations.
- [ ] Add search and filtering.
- [ ] Add validation and tests.

### Product Attributes
- [ ] Implement attribute management.
- [ ] Support attribute types and values.
- [ ] Add create, edit and delete operations.
- [ ] Add validation and tests.

### Product Reviews
- [x] Implement reviews list with product, customer, rating, comment, date, and moderation status.
- [x] Add search across product, customer, title, and comment.
- [x] Add status and rating filters.
- [x] Add pagination and empty/no-result states.
- [x] Implement review details dialog.
- [x] Support approve/reject actions with confirmation and toasts.
- [x] Support review status management (pending/approved/rejected).
- [x] Enforce moderation permission (Products.Edit) in the UI.
- [x] Add en/fa/de/ar copy with RTL support for fa and ar.
- [x] Add page and service tests.

### Existing Product Features
- [x] Product list page.
- [x] Add/edit product page.
- [x] Product images field.
- [x] Mock product data.
- [x] ProductsService with in-memory state.
- [ ] Review and improve product list functionality.
- [ ] Connect products with categories and brands.
- [ ] Connect product attributes to product forms.

## Phase 2 - Orders

- [x] Orders list.
- [x] Order creation and editing.
- [x] Mock order data.
- [x] OrdersService.
- [ ] Review order details and workflows.
- [ ] Improve order search and filtering.
- [ ] Complete returns and refunds workflow.
- [ ] Add missing tests.

## Phase 3 - Users and Access Control

- [x] Users management.
- [x] Roles management.
- [x] Permission service.
- [x] Permission guard.
- [x] Permission directive.
- [ ] Review permission management completeness.
- [ ] Improve user and role workflows.
- [ ] Add missing validation and tests.

## Phase 4 - Inventory

- [x] Product stock management.
- [x] Stock in.
- [x] Stock out.
- [x] Stock history.
- [ ] Stock adjustment.
- [ ] Low stock indicators.

## Phase 5 - Customers

- [ ] Customer list.
- [ ] Customer details.
- [ ] Customer groups.
- [ ] Customer addresses.
- [ ] Customer search and filtering.

## Phase 6 - Discounts and Campaigns

- [ ] Coupon management.
- [ ] Product discounts.
- [ ] Sales campaigns.
- [ ] Discount validation rules.

## Phase 7 - Payments and Shipping

### Payments
- [ ] Transactions list.
- [ ] Successful payments.
- [ ] Failed payments.

### Shipping
- [ ] Shipping methods.
- [ ] Shipments management.
- [ ] Order tracking.

## Phase 8 - Content Management

- [ ] Pages management.
- [ ] Blog and articles.
- [ ] Banners and sliders.
- [ ] Website menus.

## Phase 9 - Reports and Analytics

- [ ] Sales reports.
- [ ] Order reports.
- [ ] Best-selling products.
- [ ] Customer reports.

## Phase 10 - Settings

- [ ] General settings.
- [ ] Currency and financial settings.
- [ ] SEO settings.
- [ ] SMS and email settings.
- [ ] Payment gateway settings UI.

## Phase 11 - Dashboard

- [ ] Add mock statistics.
- [ ] Total orders widget.
- [ ] Net sales widget.
- [ ] Active products widget.
- [ ] Customers widget.
- [ ] Add sales charts.
- [ ] Add recent orders.
- [ ] Add best-selling products.

## Phase 12 - Frontend Quality

- [ ] Review responsive layouts.
- [ ] Review loading states.
- [ ] Review empty states.
- [ ] Review error handling.
- [ ] Review accessibility.
- [ ] Review form validation consistency.
- [ ] Review reusable components.
- [ ] Improve test coverage.
- [ ] Run production build and fix issues.

## Development Rules

1. Implement one feature at a time.
2. Preserve the existing design system.
3. Use mock data until backend integration is scheduled.
4. Use Angular Signals where appropriate.
5. Keep components focused and reusable.
6. Add tests for important business logic.
7. Update this TODO after completing each feature.
8. Update DEVELOPMENT_LOG.md after significant work.
