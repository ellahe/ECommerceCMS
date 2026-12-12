import type { LucideIcon } from '@lucide/angular';
import {
  LucideArrowDownToLine,
  LucideArrowUpFromLine,
  LucideAward,
  LucideBadgePercent,
  LucideBoxes,
  LucideChartNoAxesCombined,
  LucideCircleCheck,
  LucideCircleX,
  LucideClipboardList,
  LucideClock,
  LucideCreditCard,
  LucideFileText,
  LucideHistory,
  LucideImages,
  LucideKeyRound,
  LucideLayoutDashboard,
  LucideList,
  LucideMail,
  LucideMap,
  LucideMapPin,
  LucideMegaphone,
  LucideMenu,
  LucideNewspaper,
  LucidePackage,
  LucidePackageOpen,
  LucidePackagePlus,
  LucidePanelsTopLeft,
  LucidePercent,
  LucideReceipt,
  LucideRotateCcw,
  LucideSearch,
  LucideSettings,
  LucideSettings2,
  LucideShield,
  LucideSlidersHorizontal,
  LucideStar,
  LucideTicketPercent,
  LucideTrendingUp,
  LucideTruck,
  LucideUserRound,
  LucideUserRoundCog,
  LucideUsers,
  LucideUsersRound,
  LucideWallet,
  LucideWarehouse
} from '@lucide/angular';

export type AdminLanguage = 'en' | 'fa' | 'de' | 'ar';
export type LocalizedLabel = Record<AdminLanguage, string>;

export interface AdminMenuItem {
  id: string;
  path?: string;
  routePath?: string;
  requiredPermission?: string;
  label: LocalizedLabel;
  icon: LucideIcon;
  children?: AdminMenuItem[];
}

const labels = {
  dashboard: { en: 'Dashboard', fa: 'داشبورد', de: 'Dashboard', ar: 'لوحة التحكم' },
  products: { en: 'Products', fa: 'محصولات', de: 'Produkte', ar: 'المنتجات' },
  productList: { en: 'Product List', fa: 'فهرست محصولات', de: 'Produktliste', ar: 'قائمة المنتجات' },
  addProduct: { en: 'Add Product', fa: 'افزودن محصول', de: 'Produkt hinzufügen', ar: 'إضافة منتج' },
  categories: { en: 'Categories', fa: 'دسته‌بندی‌ها', de: 'Kategorien', ar: 'التصنيفات' },
  brands: { en: 'Brands', fa: 'برندها', de: 'Marken', ar: 'العلامات التجارية' },
  attributes: { en: 'Attributes', fa: 'ویژگی‌ها', de: 'Attribute', ar: 'السمات' },
  variants: { en: 'Variants', fa: 'انواع محصول', de: 'Varianten', ar: 'المتغيرات' },
  productReviews: { en: 'Product Reviews', fa: 'نظرات محصولات', de: 'Produktbewertungen', ar: 'تقييمات المنتجات' },
  orders: { en: 'Orders', fa: 'سفارش‌ها', de: 'Bestellungen', ar: 'الطلبات' },
  allOrders: { en: 'All Orders', fa: 'همه سفارش‌ها', de: 'Alle Bestellungen', ar: 'جميع الطلبات' },
  pendingOrders: { en: 'Pending Orders', fa: 'سفارش‌های در انتظار', de: 'Ausstehende Bestellungen', ar: 'الطلبات المعلقة' },
  completedOrders: { en: 'Completed Orders', fa: 'سفارش‌های تکمیل‌شده', de: 'Abgeschlossene Bestellungen', ar: 'الطلبات المكتملة' },
  cancelledOrders: { en: 'Cancelled Orders', fa: 'سفارش‌های لغوشده', de: 'Stornierte Bestellungen', ar: 'الطلبات الملغاة' },
  returnsRefunds: { en: 'Returns & Refunds', fa: 'مرجوعی و بازپرداخت', de: 'Retouren & Erstattungen', ar: 'المرتجعات واسترداد الأموال' },
  inventory: { en: 'Inventory', fa: 'انبار', de: 'Lagerbestand', ar: 'المخزون' },
  productStock: { en: 'Product Stock', fa: 'موجودی محصولات', de: 'Produktbestand', ar: 'مخزون المنتجات' },
  stockIn: { en: 'Stock In', fa: 'ورود به انبار', de: 'Wareneingang', ar: 'إدخال المخزون' },
  stockOut: { en: 'Stock Out', fa: 'خروج از انبار', de: 'Warenausgang', ar: 'إخراج المخزون' },
  stockHistory: { en: 'Stock History', fa: 'تاریخچه موجودی', de: 'Bestandsverlauf', ar: 'سجل المخزون' },
  customers: { en: 'Customers', fa: 'مشتریان', de: 'Kunden', ar: 'العملاء' },
  customerList: { en: 'Customer List', fa: 'فهرست مشتریان', de: 'Kundenliste', ar: 'قائمة العملاء' },
  customerGroups: { en: 'Customer Groups', fa: 'گروه‌های مشتریان', de: 'Kundengruppen', ar: 'مجموعات العملاء' },
  customerAddresses: { en: 'Customer Addresses', fa: 'نشانی مشتریان', de: 'Kundenadressen', ar: 'عناوين العملاء' },
  discountsCampaigns: { en: 'Discounts & Campaigns', fa: 'تخفیف‌ها و کمپین‌ها', de: 'Rabatte & Kampagnen', ar: 'الخصومات والحملات' },
  coupons: { en: 'Coupons', fa: 'کدهای تخفیف', de: 'Gutscheine', ar: 'الكوبونات' },
  productDiscounts: { en: 'Product Discounts', fa: 'تخفیف محصولات', de: 'Produktrabatte', ar: 'خصومات المنتجات' },
  salesCampaigns: { en: 'Sales Campaigns', fa: 'کمپین‌های فروش', de: 'Verkaufskampagnen', ar: 'حملات المبيعات' },
  payments: { en: 'Payments', fa: 'پرداخت‌ها', de: 'Zahlungen', ar: 'المدفوعات' },
  transactions: { en: 'Transactions', fa: 'تراکنش‌ها', de: 'Transaktionen', ar: 'المعاملات' },
  successfulPayments: { en: 'Successful Payments', fa: 'پرداخت‌های موفق', de: 'Erfolgreiche Zahlungen', ar: 'المدفوعات الناجحة' },
  failedPayments: { en: 'Failed Payments', fa: 'پرداخت‌های ناموفق', de: 'Fehlgeschlagene Zahlungen', ar: 'المدفوعات الفاشلة' },
  shipping: { en: 'Shipping', fa: 'ارسال', de: 'Versand', ar: 'الشحن' },
  shippingMethods: { en: 'Shipping Methods', fa: 'روش‌های ارسال', de: 'Versandarten', ar: 'طرق الشحن' },
  shipments: { en: 'Shipments', fa: 'مرسوله‌ها', de: 'Sendungen', ar: 'الشحنات' },
  orderTracking: { en: 'Order Tracking', fa: 'پیگیری سفارش', de: 'Sendungsverfolgung', ar: 'تتبع الطلبات' },
  contentManagement: { en: 'Content Management', fa: 'مدیریت محتوا', de: 'Inhaltsverwaltung', ar: 'إدارة المحتوى' },
  pages: { en: 'Pages', fa: 'صفحه‌ها', de: 'Seiten', ar: 'الصفحات' },
  blogArticles: { en: 'Blog & Articles', fa: 'وبلاگ و مقاله‌ها', de: 'Blog & Artikel', ar: 'المدونات والمقالات' },
  bannersSliders: { en: 'Banners & Sliders', fa: 'بنرها و اسلایدرها', de: 'Banner & Slider', ar: 'البنرات والشرائح' },
  websiteMenus: { en: 'Website Menus', fa: 'منوهای وب‌سایت', de: 'Website-Menüs', ar: 'قوائم الموقع' },
  reportsAnalytics: { en: 'Reports & Analytics', fa: 'گزارش‌ها و تحلیل‌ها', de: 'Berichte & Analysen', ar: 'التقارير والتحليلات' },
  reportsOverview: { en: 'Reports Overview', fa: 'نمای کلی گزارش‌ها', de: 'Berichtsübersicht', ar: 'نظرة عامة على التقارير' },
  salesReports: { en: 'Sales Reports', fa: 'گزارش فروش', de: 'Verkaufsberichte', ar: 'تقارير المبيعات' },
  orderReports: { en: 'Order Reports', fa: 'گزارش سفارش‌ها', de: 'Bestellberichte', ar: 'تقارير الطلبات' },
  bestSellingProducts: { en: 'Best Selling Products', fa: 'پرفروش‌ترین محصولات', de: 'Bestseller', ar: 'أكثر المنتجات مبيعاً' },
  customerReports: { en: 'Customer Reports', fa: 'گزارش مشتریان', de: 'Kundenberichte', ar: 'تقارير العملاء' },
  inventoryReports: { en: 'Inventory Reports', fa: 'گزارش موجودی', de: 'Bestandsberichte', ar: 'تقارير المخزون' },
  usersPermissions: { en: 'Users & Permissions', fa: 'کاربران و دسترسی‌ها', de: 'Benutzer & Berechtigungen', ar: 'المستخدمون والأذونات' },
  adminUsers: { en: 'Admin Users', fa: 'کاربران مدیر', de: 'Administratoren', ar: 'مسؤولو النظام' },
  roles: { en: 'Roles', fa: 'نقش‌ها', de: 'Rollen', ar: 'الأدوار' },
  permissions: { en: 'Permissions', fa: 'دسترسی‌ها', de: 'Berechtigungen', ar: 'الأذونات' },
  settings: { en: 'Settings', fa: 'تنظیمات', de: 'Einstellungen', ar: 'الإعدادات' },
  generalSettings: { en: 'General Settings', fa: 'تنظیمات عمومی', de: 'Allgemeine Einstellungen', ar: 'الإعدادات العامة' },
  currencySettings: { en: 'Currency & Financial Settings', fa: 'تنظیمات ارز و مالی', de: 'Währungs- & Finanzeinstellungen', ar: 'إعدادات العملة والمالية' },
  seoSettings: { en: 'SEO Settings', fa: 'تنظیمات سئو', de: 'SEO-Einstellungen', ar: 'إعدادات تحسين محركات البحث' },
  smsEmailSettings: { en: 'SMS & Email Settings', fa: 'تنظیمات پیامک و ایمیل', de: 'SMS- & E-Mail-Einstellungen', ar: 'إعدادات الرسائل النصية والبريد الإلكتروني' },
  paymentGatewaySettings: { en: 'Payment Gateway Settings', fa: 'تنظیمات درگاه پرداخت', de: 'Zahlungsanbieter-Einstellungen', ar: 'إعدادات بوابة الدفع' }
} satisfies Record<string, LocalizedLabel>;

type MenuLabel = keyof typeof labels;

const leaf = (id: MenuLabel, path: string, icon: LucideIcon): AdminMenuItem => ({
  id,
  path,
  label: labels[id],
  icon
});

const section = (id: MenuLabel, path: string, icon: LucideIcon, children: AdminMenuItem[]): AdminMenuItem => ({
  id,
  path,
  label: labels[id],
  icon,
  children: children.map(child => ({ ...child, path: `${path}/${child.path}` }))
});

const baseAdminMenu: AdminMenuItem[] = [
  leaf('dashboard', '', LucideLayoutDashboard),
  section('products', 'products', LucidePackage, [
    leaf('productList', 'product-list', LucideList),
    leaf('addProduct', 'add-product', LucidePackagePlus),
    leaf('categories', 'categories', LucideMenu),
    leaf('brands', 'brands', LucideAward),
    leaf('attributes', 'attributes', LucideSlidersHorizontal),
    leaf('variants', 'variants', LucidePackage),
    leaf('productReviews', 'reviews', LucideStar)
  ]),
  section('orders', 'orders', LucideClipboardList, [
    leaf('allOrders', 'all', LucideList),
    leaf('pendingOrders', 'pending', LucideClock),
    leaf('completedOrders', 'completed', LucideCircleCheck),
    leaf('cancelledOrders', 'cancelled', LucideCircleX),
    leaf('returnsRefunds', 'returns', LucideRotateCcw)
  ]),
  section('inventory', 'inventory', LucideWarehouse, [
    leaf('productStock', 'stock', LucideBoxes),
    leaf('stockIn', 'stock-in', LucideArrowDownToLine),
    leaf('stockOut', 'stock-out', LucideArrowUpFromLine),
    leaf('stockHistory', 'history', LucideHistory)
  ]),
  section('customers', 'customers', LucideUsers, [
    leaf('customerList', 'list', LucideUserRound),
    leaf('customerGroups', 'groups', LucideUsersRound)
  ]),
  section('discountsCampaigns', 'discounts', LucideBadgePercent, [
    leaf('coupons', 'coupons', LucideTicketPercent),
    leaf('productDiscounts', 'products', LucidePercent),
    leaf('salesCampaigns', 'campaigns', LucideMegaphone)
  ]),
  section('payments', 'payments', LucideCreditCard, [
    leaf('transactions', 'transactions', LucideReceipt),
    leaf('successfulPayments', 'successful', LucideCircleCheck),
    leaf('failedPayments', 'failed', LucideCircleX)
  ]),
  section('shipping', 'shipping', LucideTruck, [
    leaf('shippingMethods', 'methods', LucideSettings),
    leaf('shipments', 'shipments', LucidePackageOpen),
    leaf('orderTracking', 'tracking', LucideMap)
  ]),
  section('contentManagement', 'content', LucidePanelsTopLeft, [
    leaf('pages', 'pages', LucideFileText),
    leaf('blogArticles', 'blog', LucideNewspaper),
    leaf('bannersSliders', 'banners', LucideImages),
    leaf('websiteMenus', 'menus', LucideMenu)
  ]),
  section('reportsAnalytics', 'reports', LucideChartNoAxesCombined, [
    leaf('reportsOverview', 'overview', LucideChartNoAxesCombined),
    leaf('salesReports', 'sales', LucideTrendingUp),
    leaf('orderReports', 'orders', LucideClipboardList),
    leaf('bestSellingProducts', 'best-sellers', LucideAward),
    leaf('customerReports', 'customers', LucideUsers),
    leaf('inventoryReports', 'inventory', LucideBoxes)
  ]),
  section('usersPermissions', 'users', LucideShield, [
    leaf('adminUsers', 'admins', LucideUserRoundCog),
    leaf('roles', 'roles', LucideUsersRound)
  ]),
  section('settings', 'settings', LucideSettings2, [
    leaf('generalSettings', 'general', LucideSettings),
    leaf('currencySettings', 'currency', LucideWallet),
    leaf('seoSettings', 'seo', LucideSearch),
    leaf('smsEmailSettings', 'notifications', LucideMail),
    leaf('paymentGatewaySettings', 'payment-gateway', LucideCreditCard)
  ])
];

const requiredPermissionById: Record<string, string> = {
  dashboard: 'Dashboard.View',
  productList: 'Products.View', addProduct: 'Products.Create', categories: 'Categories.View', brands: 'Brands.View', attributes: 'Attributes.View', variants: 'Variants.View', productReviews: 'Products.View',
  allOrders: 'Orders.View', pendingOrders: 'Orders.View', completedOrders: 'Orders.View', cancelledOrders: 'Orders.View', returnsRefunds: 'Orders.View',
  productStock: 'Inventory.View', stockIn: 'Inventory.View', stockOut: 'Inventory.View', stockHistory: 'Inventory.View',
  customerList: 'Customers.View', customerGroups: 'Customers.View',
  coupons: 'Discounts.View', productDiscounts: 'Discounts.View', salesCampaigns: 'Discounts.View',
  transactions: 'Payments.View', successfulPayments: 'Payments.View', failedPayments: 'Payments.View',
  shippingMethods: 'Shipping.View', shipments: 'Shipping.View', orderTracking: 'Shipping.View',
  pages: 'Content.View', blogArticles: 'Content.View', bannersSliders: 'Content.View', websiteMenus: 'Content.View',
  reportsOverview: 'Reports.View', salesReports: 'Reports.View', orderReports: 'Reports.View', bestSellingProducts: 'Reports.View', customerReports: 'Reports.View', inventoryReports: 'Reports.View',
  adminUsers: 'Users.View', roles: 'Roles.View',
  generalSettings: 'Settings.View', currencySettings: 'Settings.View', seoSettings: 'Settings.View', smsEmailSettings: 'Settings.View', paymentGatewaySettings: 'Settings.View'
};

const routePathById: Record<string, string> = {
  adminUsers: '/users',
  roles: '/roles',
  orders: '/orders',
  allOrders: '/orders',
  pendingOrders: '/orders/pending',
  completedOrders: '/orders/completed',
  cancelledOrders: '/orders/cancelled',
  returnsRefunds: '/orders/returns',
  customerList: '/customers/list',
  customerGroups: '/customers/groups',
  coupons: '/discounts',
  productDiscounts: '/discounts/products',
  salesCampaigns: '/discounts/campaigns',
  transactions: '/payments/transactions',
  successfulPayments: '/payments/successful',
  failedPayments: '/payments/failed',
  reportsAnalytics: '/reports',
  reportsOverview: '/reports',
  salesReports: '/reports/sales',
  orderReports: '/reports/orders',
  bestSellingProducts: '/reports/best-sellers',
  customerReports: '/reports/customers',
  inventoryReports: '/reports/inventory'
};

const addAccessMetadata = (item: AdminMenuItem): AdminMenuItem => ({
  ...item,
  routePath: routePathById[item.id] ?? item.routePath,
  requiredPermission: requiredPermissionById[item.id],
  children: item.children?.map(addAccessMetadata)
});

export const ADMIN_MENU: AdminMenuItem[] = baseAdminMenu.map(addAccessMetadata);
