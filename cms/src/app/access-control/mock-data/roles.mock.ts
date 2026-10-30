import type { LocalizedText, Role } from '../models/access-control.models';
import { MOCK_PERMISSIONS } from './permissions.mock';

const permissionById = new Map(MOCK_PERMISSIONS.map(permission => [permission.id, permission]));
const allPermissionIds = MOCK_PERMISSIONS.map(permission => permission.id);
const viewPermissionIds = allPermissionIds.filter(id => id.endsWith('.View'));

interface RoleSeed {
  id: string;
  name: string;
  description: string;
  localizedName: LocalizedText;
  localizedDescription: LocalizedText;
  permissionIds: string[];
}

const roleSeeds: RoleSeed[] = [
  {
    id: 'role-super-admin',
    name: 'Super Admin',
    description: 'Full access to every CMS module.',
    localizedName: { en: 'Super Admin', fa: 'مدیر ارشد', de: 'Super-Administrator' },
    localizedDescription: { en: 'Full access to every CMS module.', fa: 'دسترسی کامل به همه بخش‌های سامانه.', de: 'Vollzugriff auf alle CMS-Bereiche.' },
    permissionIds: allPermissionIds
  },
  {
    id: 'role-admin',
    name: 'Admin',
    description: 'Manage the store and its operations.',
    localizedName: { en: 'Admin', fa: 'مدیر', de: 'Administrator' },
    localizedDescription: { en: 'Manage the store and its operations.', fa: 'مدیریت فروشگاه و عملیات روزانه.', de: 'Verwaltet den Shop und seine Abläufe.' },
    permissionIds: allPermissionIds.filter(id => id !== 'Settings.Edit')
  },
  {
    id: 'role-product-manager',
    name: 'Product Manager',
    description: 'Manage products, categories, brands, and publishing.',
    localizedName: { en: 'Product Manager', fa: 'مدیر محصولات', de: 'Produktmanager' },
    localizedDescription: { en: 'Manage products, categories, brands, and publishing.', fa: 'مدیریت محصولات، دسته‌بندی‌ها، برندها و انتشار.', de: 'Verwaltet Produkte, Kategorien, Marken und Veröffentlichungen.' },
    permissionIds: [
      'Dashboard.View', 'Products.View', 'Products.Create', 'Products.Edit', 'Products.Publish',
      'Categories.View', 'Categories.Create', 'Categories.Edit', 'Categories.Delete',
      'Brands.View', 'Brands.Create', 'Brands.Edit', 'Brands.Delete', 'Content.View', 'Reports.View'
    ]
  },
  {
    id: 'role-order-manager',
    name: 'Order Manager',
    description: 'Manage orders, returns, and fulfillment.',
    localizedName: { en: 'Order Manager', fa: 'مدیر سفارش‌ها', de: 'Bestellmanager' },
    localizedDescription: { en: 'Manage orders, returns, and fulfillment.', fa: 'مدیریت سفارش‌ها، مرجوعی‌ها و ارسال.', de: 'Verwaltet Bestellungen, Retouren und Versand.' },
    permissionIds: [
      'Dashboard.View', 'Orders.View', 'Orders.Edit', 'Orders.Cancel', 'Orders.Refund',
      'Customers.View', 'Shipping.View', 'Shipping.Manage', 'Payments.View'
    ]
  },
  {
    id: 'role-inventory-manager',
    name: 'Inventory Manager',
    description: 'Manage stock levels and warehouse movements.',
    localizedName: { en: 'Inventory Manager', fa: 'مدیر انبار', de: 'Lagerverwalter' },
    localizedDescription: { en: 'Manage stock levels and warehouse movements.', fa: 'مدیریت موجودی و جابه‌جایی کالا در انبار.', de: 'Verwaltet Bestände und Lagerbewegungen.' },
    permissionIds: ['Dashboard.View', 'Products.View', 'Inventory.View', 'Inventory.Manage', 'Inventory.StockIn', 'Inventory.StockOut']
  },
  {
    id: 'role-support',
    name: 'Support',
    description: 'View customer and order information to provide support.',
    localizedName: { en: 'Support', fa: 'پشتیبانی', de: 'Support' },
    localizedDescription: { en: 'View customer and order information to provide support.', fa: 'مشاهده اطلاعات مشتری و سفارش برای پاسخ‌گویی.', de: 'Sieht Kunden- und Bestellinformationen für den Support.' },
    permissionIds: ['Dashboard.View', 'Customers.View', 'Orders.View', 'Orders.Edit', 'Shipping.View']
  },
  {
    id: 'role-accountant',
    name: 'Accountant',
    description: 'Review transactions, payments, and financial reports.',
    localizedName: { en: 'Accountant', fa: 'حسابدار', de: 'Buchhaltung' },
    localizedDescription: { en: 'Review transactions, payments, and financial reports.', fa: 'بررسی تراکنش‌ها، پرداخت‌ها و گزارش‌های مالی.', de: 'Prüft Transaktionen, Zahlungen und Finanzberichte.' },
    permissionIds: ['Dashboard.View', 'Orders.View', 'Payments.View', 'Payments.Manage', 'Payments.Refund', 'Reports.View', 'Reports.Export']
  },
  {
    id: 'role-viewer',
    name: 'Viewer',
    description: 'Read-only access to available modules.',
    localizedName: { en: 'Viewer', fa: 'مشاهده‌گر', de: 'Leser' },
    localizedDescription: { en: 'Read-only access to available modules.', fa: 'دسترسی فقط برای مشاهده بخش‌های مجاز.', de: 'Lesezugriff auf verfügbare Bereiche.' },
    permissionIds: viewPermissionIds
  }
];

export const MOCK_ROLES: Role[] = roleSeeds.map(seed => ({
  id: seed.id,
  name: seed.name,
  description: seed.description,
  localizedName: seed.localizedName,
  localizedDescription: seed.localizedDescription,
  isSystemRole: true,
  permissions: seed.permissionIds.map(id => permissionById.get(id)).filter(permission => permission !== undefined)
}));
