import type { Permission } from '../models/access-control.models';

const permissionIds = [
  'Dashboard.View',
  'Products.View', 'Products.Create', 'Products.Edit', 'Products.Delete', 'Products.Publish',
  'Categories.View', 'Categories.Create', 'Categories.Edit', 'Categories.Delete',
  'Brands.View', 'Brands.Create', 'Brands.Edit', 'Brands.Delete',
  'Attributes.View', 'Attributes.Create', 'Attributes.Edit', 'Attributes.Delete',
  'Variants.View', 'Variants.Create', 'Variants.Edit', 'Variants.Delete',
  'Orders.View', 'Orders.Edit', 'Orders.Cancel', 'Orders.Refund',
  'Inventory.View', 'Inventory.Manage', 'Inventory.StockIn', 'Inventory.StockOut',
  'Customers.View', 'Customers.Create', 'Customers.Edit', 'Customers.Delete',
  'Discounts.View', 'Discounts.Create', 'Discounts.Edit', 'Discounts.Delete',
  'Campaigns.View', 'Campaigns.Create', 'Campaigns.Edit', 'Campaigns.Delete',
  'Payments.View', 'Payments.Manage', 'Payments.Refund',
  'Shipping.View', 'Shipping.Manage',
  'Content.View', 'Content.Create', 'Content.Edit', 'Content.Delete', 'Content.Publish',
  'Reports.View', 'Reports.Export',
  'Users.View', 'Users.Create', 'Users.Edit', 'Users.Delete', 'Users.AssignRole',
  'Roles.View', 'Roles.Create', 'Roles.Edit', 'Roles.Delete', 'Roles.AssignPermissions',
  'Settings.View', 'Settings.Edit'
] as const;

export const MOCK_PERMISSIONS: Permission[] = permissionIds.map(id => {
  const [module, action] = id.split('.');
  const readableAction = action.replace(/([a-z])([A-Z])/g, '$1 $2');
  const name = `${readableAction} ${module}`;
  return { id, name, description: name, module, action };
});
