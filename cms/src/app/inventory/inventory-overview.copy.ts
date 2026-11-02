import type { AdminLanguage } from '../navigation/admin-menu.config';

const english = {
  inventory: 'Inventory',
  title: 'Stock overview',
  subtitle: 'Monitor available product quantities and identify items that need replenishment.',
  totalProducts: 'Total products',
  totalStock: 'Total stock quantity',
  lowStockProducts: 'Low stock products',
  outOfStockProducts: 'Out of stock products',
  searchLabel: 'Search inventory',
  searchPlaceholder: 'Search by product name or SKU',
  categoryFilter: 'Category',
  allCategories: 'All categories',
  statusFilter: 'Stock status',
  allStatuses: 'All statuses',
  clearFilters: 'Clear filters',
  product: 'Product',
  sku: 'SKU',
  category: 'Category',
  availableStock: 'Available stock',
  status: 'Status',
  inStock: 'In stock',
  lowStock: 'Low stock',
  outOfStock: 'Out of stock',
  notTracked: 'Not tracked',
  noProducts: 'No inventory products found.',
  noResults: 'No products match this search or filter.',
  noImage: 'No image'
} satisfies Record<string, string>;

export type InventoryCopyKey = keyof typeof english;

const persian: Record<InventoryCopyKey, string> = {
  inventory: 'انبار',
  title: 'نمای کلی موجودی',
  subtitle: 'موجودی کالاها را بررسی کنید و کالاهای نیازمند تأمین را شناسایی کنید.',
  totalProducts: 'تعداد کل کالاها',
  totalStock: 'مجموع موجودی',
  lowStockProducts: 'کالاهای کم‌موجود',
  outOfStockProducts: 'کالاهای ناموجود',
  searchLabel: 'جستجوی موجودی',
  searchPlaceholder: 'جستجو بر اساس نام کالا یا SKU',
  categoryFilter: 'دسته‌بندی',
  allCategories: 'همه دسته‌بندی‌ها',
  statusFilter: 'وضعیت موجودی',
  allStatuses: 'همه وضعیت‌ها',
  clearFilters: 'پاک کردن فیلترها',
  product: 'کالا',
  sku: 'کد کالا',
  category: 'دسته‌بندی',
  availableStock: 'موجودی قابل فروش',
  status: 'وضعیت',
  inStock: 'موجود',
  lowStock: 'کم‌موجود',
  outOfStock: 'ناموجود',
  notTracked: 'بدون مدیریت موجودی',
  noProducts: 'کالایی با موجودی قابل مدیریت پیدا نشد.',
  noResults: 'کالایی با این جستجو یا فیلتر پیدا نشد.',
  noImage: 'بدون تصویر'
};

const german: Record<InventoryCopyKey, string> = {
  inventory: 'Lagerbestand',
  title: 'Bestandsübersicht',
  subtitle: 'Produktbestände prüfen und Artikel mit Nachfüllbedarf erkennen.',
  totalProducts: 'Produkte gesamt',
  totalStock: 'Gesamtbestand',
  lowStockProducts: 'Produkte mit niedrigem Bestand',
  outOfStockProducts: 'Nicht vorrätige Produkte',
  searchLabel: 'Bestand suchen',
  searchPlaceholder: 'Nach Produktname oder SKU suchen',
  categoryFilter: 'Kategorie',
  allCategories: 'Alle Kategorien',
  statusFilter: 'Bestandsstatus',
  allStatuses: 'Alle Status',
  clearFilters: 'Filter zurücksetzen',
  product: 'Produkt',
  sku: 'SKU',
  category: 'Kategorie',
  availableStock: 'Verfügbarer Bestand',
  status: 'Status',
  inStock: 'Auf Lager',
  lowStock: 'Niedriger Bestand',
  outOfStock: 'Nicht auf Lager',
  notTracked: 'Nicht erfasst',
  noProducts: 'Keine Produkte mit verwaltetem Bestand gefunden.',
  noResults: 'Keine Produkte entsprechen Suche oder Filter.',
  noImage: 'Kein Bild'
};

export const INVENTORY_OVERVIEW_COPY: Record<AdminLanguage, Record<InventoryCopyKey, string>> = {
  en: english,
  fa: persian,
  de: german
};

export function inventoryText(language: AdminLanguage, key: InventoryCopyKey): string {
  return INVENTORY_OVERVIEW_COPY[language][key];
}
