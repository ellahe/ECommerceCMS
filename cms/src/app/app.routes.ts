import { type Route, type Routes } from '@angular/router';
import { ADMIN_MENU, type AdminMenuItem } from './navigation/admin-menu.config';
import { AdminPage } from './pages/admin-page';
import { AddProductPage } from './products/add-product-page';
import { ProductListPage } from './products/product-list-page';
import { permissionGuard } from './access-control/guards/permission.guard';
import { AccessDeniedPage } from './access-control/shared/pages/access-denied-page';
import { UsersListPage } from './access-control/users/pages/users-list-page';
import { UserFormPage } from './access-control/users/pages/user-form-page';
import { RolesListPage } from './access-control/roles/pages/roles-list-page';
import { RoleFormPage } from './access-control/roles/pages/role-form-page';

const pageRoute = (item: AdminMenuItem): Route => ({
	path: item.path ?? '',
	component: item.id === 'productList' ? ProductListPage : item.id === 'addProduct' ? AddProductPage : AdminPage,
	...(item.requiredPermission ? { canActivate: [permissionGuard] } : {}),
	...(item.path ? {} : { pathMatch: 'full' as const }),
	data: { menuId: item.id, menuLabel: item.label, permission: item.requiredPermission }
});

export const routes: Routes = [
	{ path: 'access-denied', component: AccessDeniedPage },
	{ path: 'users', component: UsersListPage, canActivate: [permissionGuard], data: { permission: 'Users.View' } },
	{ path: 'users/create', component: UserFormPage, canActivate: [permissionGuard], data: { permission: 'Users.Create' } },
	{ path: 'users/:id/edit', component: UserFormPage, canActivate: [permissionGuard], data: { permission: 'Users.Edit' } },
	{ path: 'roles', component: RolesListPage, canActivate: [permissionGuard], data: { permission: 'Roles.View' } },
	{ path: 'roles/create', component: RoleFormPage, canActivate: [permissionGuard], data: { permission: 'Roles.Create' } },
	{ path: 'roles/:id/edit', component: RoleFormPage, canActivate: [permissionGuard], data: { permission: 'Roles.Edit' } },
	{ path: 'products/:id/edit', component: AddProductPage, canActivate: [permissionGuard], data: { permission: 'Products.Edit' } },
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
