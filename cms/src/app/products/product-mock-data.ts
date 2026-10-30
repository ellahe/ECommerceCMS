import { Brand, Category, Warehouse } from './product.models';

export const PRODUCT_CATEGORIES: Category[] = [
  { id: 'electronics', name: { en: 'Mobile & accessories', fa: 'موبایل و لوازم جانبی', de: 'Mobilgeräte & Zubehör' } },
  { id: 'home', name: { en: 'Home & kitchen', fa: 'خانه و آشپزخانه', de: 'Wohnen & Küche' } },
  { id: 'fashion', name: { en: 'Clothing & accessories', fa: 'پوشاک و اکسسوری', de: 'Mode & Accessoires' } },
  { id: 'beauty', name: { en: 'Beauty & health', fa: 'زیبایی و سلامت', de: 'Beauty & Gesundheit' } },
  { id: 'books', name: { en: 'Books & stationery', fa: 'کتاب و نوشت‌افزار', de: 'Bücher & Schreibwaren' } }
];

export const PRODUCT_BRANDS: Brand[] = [
  { id: 'nava', name: { en: 'Nava', fa: 'ناوا', de: 'Nava' } },
  { id: 'mehr', name: { en: 'Mehr', fa: 'مهر', de: 'Mehr' } },
  { id: 'dorsa', name: { en: 'Dorsa', fa: 'درسا', de: 'Dorsa' } },
  { id: 'other', name: { en: 'Other brands', fa: 'سایر برندها', de: 'Weitere Marken' } }
];

export const PRODUCT_WAREHOUSES: Warehouse[] = [
  { id: 'tehran', name: { en: 'Tehran central warehouse', fa: 'انبار مرکزی تهران', de: 'Zentrallager Teheran' } },
  { id: 'karaj', name: { en: 'Karaj warehouse', fa: 'انبار کرج', de: 'Lager Karadsch' } },
  { id: 'tabriz', name: { en: 'Tabriz warehouse', fa: 'انبار تبریز', de: 'Lager Täbris' } }
];

export const EXISTING_PRODUCT_SKUS: readonly string[] = [
  'NAVA-1001',
  'MEHR-2040',
  'DORSA-0312',
  'SAMPLE-001'
];
