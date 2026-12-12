import { type Route, type Routes } from '@angular/router';
import { ADMIN_MENU, type AdminMenuItem } from './navigation/admin-menu.config';
import { AdminPage } from './pages/admin-page';
import { AddProductPage } from './products/add-product-page';
import { ProductListPage } from './products/product-list-page';
import { CategoryListPage } from './categories/category-list-page';
import { CategoryFormPage } from './categories/category-form-page';
import { BrandListPage } from './brands/brand-list-page';
import { BrandFormPage } from './brands/brand-form-page';
import { AttributeListPage } from './attributes/attribute-list-page';
import { AttributeFormPage } from './attributes/attribute-form-page';
import { VariantListPage } from './variants/variant-list-page';
import { VariantFormPage } from './variants/variant-form-page';
import { OrdersListPage } from './orders/orders-list-page';
import { OrderFormPage } from './orders/order-form-page';
import { CustomerListPage } from './customers/customer-list-page';
import { CustomerFormPage } from './customers/customer-form-page';
import { CustomerGroupsPage } from './customers/customer-groups-page';
import { DiscountListPage } from './discounts/discount-list-page';
import { DiscountFormPage } from './discounts/discount-form-page';
import { PaymentListPage } from './payments/payment-list-page';
import { CampaignListPage } from './campaigns/campaign-list-page';
import { CampaignFormPage } from './campaigns/campaign-form-page';
import { permissionGuard } from './access-control/guards/permission.guard';
import { AccessDeniedPage } from './access-control/shared/pages/access-denied-page';


const pageRoute = (item: AdminMenuItem): Route => ({
	path: item.path ?? '',
	...(item.id === 'productStock'
		? { loadComponent: () => import('./inventory/stock-overview-page').then(module => module.StockOverviewPage) }
		: item.id === 'stockIn'
		? { loadComponent: () => import('./inventory/stock-in-page').then(module => module.StockInPage) }
		: item.id === 'stockOut'
		? { loadComponent: () => import('./inventory/stock-out-page').then(module => module.StockOutPage) }
		: item.id === 'stockHistory'
		? { loadComponent: () => import('./inventory/stock-history-page').then(module => module.StockHistoryPage) }
		: item.id === 'productReviews'
		? { loadComponent: () => import('./product-reviews/product-review-list-page').then(module => module.ProductReviewListPage) }
		: item.id === 'shippingMethods'
		? { loadComponent: () => import('./shipping/shipping-methods-list-page').then(module => module.ShippingMethodsListPage) }
		: item.id === 'shipments'
		? { loadComponent: () => import('./shipping/shipments-list-page').then(module => module.ShipmentsListPage) }
		: item.id === 'orderTracking'
		? { loadComponent: () => import('./shipping/order-tracking-page').then(module => module.OrderTrackingPage) }
		: item.id === 'pages'
		? { loadComponent: () => import('./content/pages/pages-list-page').then(module => module.PagesListPage) }
		: item.id === 'blogArticles'
		? { loadComponent: () => import('./content/blog/articles-list-page').then(module => module.ArticlesListPage) }
		: item.id === 'bannersSliders'
		? { loadComponent: () => import('./content/banners/banners-list-page').then(module => module.BannersListPage) }
		: item.id === 'websiteMenus'
		? { loadComponent: () => import('./content/menus/menus-list-page').then(module => module.MenusListPage) }
		: { component: item.id === 'productList' ? ProductListPage : item.id === 'addProduct' ? AddProductPage : item.id === 'categories' ? CategoryListPage : item.id === 'brands' ? BrandListPage : item.id === 'attributes' ? AttributeListPage : item.id === 'variants' ? VariantListPage : AdminPage }),
	...(item.requiredPermission ? { canActivate: [permissionGuard] } : {}),
	...(item.path ? {} : { pathMatch: 'full' as const }),
	data: { menuId: item.id, menuLabel: item.label, permission: item.requiredPermission }
});


export const routes: Routes = [
	{ path: 'access-denied', component: AccessDeniedPage },
	{ path: 'users', loadComponent: () => import('./access-control/users/pages/users-list-page').then(m => m.UsersListPage), canActivate: [permissionGuard], data: { permission: 'Users.View' } },
	{ path: 'users/create', loadComponent: () => import('./access-control/users/pages/user-form-page').then(m => m.UserFormPage), canActivate: [permissionGuard], data: { permission: 'Users.Create' } },
	{ path: 'users/:id/edit', loadComponent: () => import('./access-control/users/pages/user-form-page').then(m => m.UserFormPage), canActivate: [permissionGuard], data: { permission: 'Users.Edit' } },
	{ path: 'roles', loadComponent: () => import('./access-control/roles/pages/roles-list-page').then(m => m.RolesListPage), canActivate: [permissionGuard], data: { permission: 'Roles.View' } },
	{ path: 'roles/create', loadComponent: () => import('./access-control/roles/pages/role-form-page').then(m => m.RoleFormPage), canActivate: [permissionGuard], data: { permission: 'Roles.Create' } },
	{ path: 'roles/:id/edit', loadComponent: () => import('./access-control/roles/pages/role-form-page').then(m => m.RoleFormPage), canActivate: [permissionGuard], data: { permission: 'Roles.Edit' } },
	{ path: 'customers/list', loadComponent: () => import('./customers/customer-list-page').then(m => m.CustomerListPage), canActivate: [permissionGuard], data: { permission: 'Customers.View' } },
	{ path: 'customers/create', loadComponent: () => import('./customers/customer-form-page').then(m => m.CustomerFormPage), canActivate: [permissionGuard], data: { permission: 'Customers.Create' } },
	{ path: 'customers/:id/edit', loadComponent: () => import('./customers/customer-form-page').then(m => m.CustomerFormPage), canActivate: [permissionGuard], data: { permission: 'Customers.Edit' } },
	{ path: 'customers/groups', loadComponent: () => import('./customers/customer-groups-page').then(m => m.CustomerGroupsPage), canActivate: [permissionGuard], data: { permission: 'Customers.View' } },
	{ path: 'products/:id/edit', component: AddProductPage, canActivate: [permissionGuard], data: { permission: 'Products.Edit' } },
	{ path: 'orders', component: OrdersListPage, canActivate: [permissionGuard], data: { permission: 'Orders.View' } },
	{ path: 'orders/pending', component: OrdersListPage, canActivate: [permissionGuard], data: { permission: 'Orders.View', statusFilter: 'pending' } },
	{ path: 'orders/completed', component: OrdersListPage, canActivate: [permissionGuard], data: { permission: 'Orders.View', statusFilter: 'completed' } },
	{ path: 'orders/cancelled', component: OrdersListPage, canActivate: [permissionGuard], data: { permission: 'Orders.View', statusFilter: 'cancelled' } },
	{ path: 'orders/returns', component: OrdersListPage, canActivate: [permissionGuard], data: { permission: 'Orders.View', statusFilter: 'refunded' } },
	{ path: 'orders/create', component: OrderFormPage, canActivate: [permissionGuard], data: { permission: 'Orders.Edit' } },
	{ path: 'orders/:id/edit', component: OrderFormPage, canActivate: [permissionGuard], data: { permission: 'Orders.Edit' } },
	{ path: 'discounts', loadComponent: () => import('./discounts/discount-list-page').then(m => m.DiscountListPage), canActivate: [permissionGuard], data: { permission: 'Discounts.View', discountScope: 'order' } },
	{ path: 'discounts/create', loadComponent: () => import('./discounts/discount-form-page').then(m => m.DiscountFormPage), canActivate: [permissionGuard], data: { permission: 'Discounts.Create' } },
	{ path: 'discounts/:id/edit', loadComponent: () => import('./discounts/discount-form-page').then(m => m.DiscountFormPage), canActivate: [permissionGuard], data: { permission: 'Discounts.Edit' } },
	{ path: 'discounts/products', loadComponent: () => import('./discounts/discount-list-page').then(m => m.DiscountListPage), canActivate: [permissionGuard], data: { permission: 'Discounts.View', discountScope: 'products' } },
	{ path: 'discounts/campaigns', loadComponent: () => import('./campaigns/campaign-list-page').then(m => m.CampaignListPage), canActivate: [permissionGuard], data: { permission: 'Discounts.View' } },
	{ path: 'discounts/campaigns/create', loadComponent: () => import('./campaigns/campaign-form-page').then(m => m.CampaignFormPage), canActivate: [permissionGuard], data: { permission: 'Discounts.Create' } },
	{ path: 'discounts/campaigns/:id/edit', loadComponent: () => import('./campaigns/campaign-form-page').then(m => m.CampaignFormPage), canActivate: [permissionGuard], data: { permission: 'Discounts.Edit' } },
	{ path: 'payments/transactions', loadComponent: () => import('./payments/payment-list-page').then(m => m.PaymentListPage), canActivate: [permissionGuard], data: { permission: 'Payments.View', paymentStatus: 'all' } },
	{ path: 'payments/successful', loadComponent: () => import('./payments/payment-list-page').then(m => m.PaymentListPage), canActivate: [permissionGuard], data: { permission: 'Payments.View', paymentStatus: 'paid' } },
	{ path: 'payments/failed', loadComponent: () => import('./payments/payment-list-page').then(m => m.PaymentListPage), canActivate: [permissionGuard], data: { permission: 'Payments.View', paymentStatus: 'failed' } },
	{ path: 'shipping/methods/create', loadComponent: () => import('./shipping/shipping-method-form-page').then(m => m.ShippingMethodFormPage), canActivate: [permissionGuard], data: { permission: 'Shipping.Manage' } },
	{ path: 'shipping/methods/:id/edit', loadComponent: () => import('./shipping/shipping-method-form-page').then(m => m.ShippingMethodFormPage), canActivate: [permissionGuard], data: { permission: 'Shipping.Manage' } },
	{ path: 'shipping/shipments/create', loadComponent: () => import('./shipping/shipment-form-page').then(m => m.ShipmentFormPage), canActivate: [permissionGuard], data: { permission: 'Shipping.Manage' } },
	{ path: 'shipping/shipments/:id/edit', loadComponent: () => import('./shipping/shipment-form-page').then(m => m.ShipmentFormPage), canActivate: [permissionGuard], data: { permission: 'Shipping.Manage' } },
	{ path: 'content/pages/create', loadComponent: () => import('./content/pages/page-form-page').then(m => m.PageFormPage), canActivate: [permissionGuard], data: { permission: 'Content.Create' } },
	{ path: 'content/pages/:id/edit', loadComponent: () => import('./content/pages/page-form-page').then(m => m.PageFormPage), canActivate: [permissionGuard], data: { permission: 'Content.Edit' } },
	{ path: 'content/blog/create', loadComponent: () => import('./content/blog/article-form-page').then(m => m.ArticleFormPage), canActivate: [permissionGuard], data: { permission: 'Content.Create' } },
	{ path: 'content/blog/:id/edit', loadComponent: () => import('./content/blog/article-form-page').then(m => m.ArticleFormPage), canActivate: [permissionGuard], data: { permission: 'Content.Edit' } },
	{ path: 'content/banners/create', loadComponent: () => import('./content/banners/banner-form-page').then(m => m.BannerFormPage), canActivate: [permissionGuard], data: { permission: 'Content.Create' } },
	{ path: 'content/banners/:id/edit', loadComponent: () => import('./content/banners/banner-form-page').then(m => m.BannerFormPage), canActivate: [permissionGuard], data: { permission: 'Content.Edit' } },
	{ path: 'content/menus/create', loadComponent: () => import('./content/menus/menu-form-page').then(m => m.MenuFormPage), canActivate: [permissionGuard], data: { permission: 'Content.Create' } },
	{ path: 'content/menus/:id/edit', loadComponent: () => import('./content/menus/menu-form-page').then(m => m.MenuFormPage), canActivate: [permissionGuard], data: { permission: 'Content.Edit' } },
	{ path: 'reports', loadComponent: () => import('./reports/reports-overview-page').then(m => m.ReportsOverviewPage), canActivate: [permissionGuard], data: { permission: 'Reports.View' } },
	{ path: 'reports/sales', loadComponent: () => import('./reports/sales-report-page').then(m => m.SalesReportPage), canActivate: [permissionGuard], data: { permission: 'Reports.View' } },
	{ path: 'reports/orders', loadComponent: () => import('./reports/orders-report-page').then(m => m.OrdersReportPage), canActivate: [permissionGuard], data: { permission: 'Reports.View' } },
	{ path: 'reports/best-sellers', loadComponent: () => import('./reports/products-report-page').then(m => m.ProductsReportPage), canActivate: [permissionGuard], data: { permission: 'Reports.View' } },
	{ path: 'reports/customers', loadComponent: () => import('./reports/customers-report-page').then(m => m.CustomersReportPage), canActivate: [permissionGuard], data: { permission: 'Reports.View' } },
	{ path: 'reports/inventory', loadComponent: () => import('./reports/inventory-report-page').then(m => m.InventoryReportPage), canActivate: [permissionGuard], data: { permission: 'Reports.View' } },
	{ path: 'products/categories/add', component: CategoryFormPage, canActivate: [permissionGuard], data: { permission: 'Categories.Create' } },
	{ path: 'products/categories/:id/edit', component: CategoryFormPage, canActivate: [permissionGuard], data: { permission: 'Categories.Edit' } },
	{ path: 'products/brands/add', component: BrandFormPage, canActivate: [permissionGuard], data: { permission: 'Brands.Create' } },
	{ path: 'products/brands/:id/edit', component: BrandFormPage, canActivate: [permissionGuard], data: { permission: 'Brands.Edit' } },
	{ path: 'products/attributes/add', component: AttributeFormPage, canActivate: [permissionGuard], data: { permission: 'Attributes.Create' } },
	{ path: 'products/attributes/:id/edit', component: AttributeFormPage, canActivate: [permissionGuard], data: { permission: 'Attributes.Edit' } },
	{ path: 'products/variants/add', component: VariantFormPage, canActivate: [permissionGuard], data: { permission: 'Variants.Create' } },
	{ path: 'products/variants/:id/edit', component: VariantFormPage, canActivate: [permissionGuard], data: { permission: 'Variants.Edit' } },
	...ADMIN_MENU.flatMap(item => {
		if (!item.children?.length) {
			if (item.routePath) return [];
			return [pageRoute(item)];
		}

		return [
			...(item.routePath ? [] : [{
				path: item.path,
				pathMatch: 'full' as const,
				redirectTo: `/${item.children[0].path}`
			}]),
			...item.children.filter(child => !child.routePath).map(pageRoute)
		];
	}),
	{ path: '**', redirectTo: '' }
];
