import { Brand, Category, Product, Warehouse } from './product.models';

export const PRODUCT_CATEGORIES: Category[] = [
  { id: 'electronics', name: { en: 'Mobile & accessories', fa: 'موبایل و لوازم جانبی', de: 'Mobilgeräte & Zubehör' } },
  { id: 'home', name: { en: 'Home & kitchen', fa: 'خانه و آشپزخانه', de: 'Wohnen & Küche' } },
  { id: 'fashion', name: { en: 'Clothing & accessories', fa: 'پوشاک و اکسسوری', de: 'Mode & Accessoires' } },
  { id: 'beauty', name: { en: 'Beauty & health', fa: 'زیبایی و سلامت', de: 'Beauty & Gesundheit' } },
  { id: 'books', name: { en: 'Books & stationery', fa: 'کتاب و نوشت‌افزار', de: 'Bücher & Schreibwaren' } }
];

export const PRODUCT_BRANDS: Brand[] = [
  { id: 'nava', name: { en: 'Nava', fa: 'ناوا', de: 'Nava' }, description: { en: 'Consumer electronics and accessories brand', fa: 'برند Ilکترونیک مدرن و لوازم جانبی', de: 'Marke für Unterhaltungselektronik und Zubehör' }, logoUrl: '', isActive: true },
  { id: 'mehr', name: { en: 'Mehr', fa: 'مهر', de: 'Mehr' }, description: { en: 'Home appliances and lighting brand', fa: 'برند أدوات خانگی و چراغ', de: 'Marke für Haushaltsgeräte und Beleuchtung' }, logoUrl: '', isActive: true },
  { id: 'dorsa', name: { en: 'Dorsa', fa: 'درسا', de: 'Dorsa' }, description: { en: 'Fashion and accessories brand', fa: 'برند پوشاک و اکسسوری', de: 'Modemarke und Accessoires' }, logoUrl: '', isActive: true },
  { id: 'other', name: { en: 'Other brands', fa: 'سایر برندها', de: 'Weitere Marken' }, description: { en: 'Miscellaneous brands', fa: 'برندهای متنوع', de: 'Verschiedene Marken' }, logoUrl: '', isActive: false }
];

export const PRODUCT_WAREHOUSES: Warehouse[] = [
  { id: 'tehran', name: { en: 'Tehran central warehouse', fa: 'انبار مرکزی تهران', de: 'Zentrallager Teheran' } },
  { id: 'karaj', name: { en: 'Karaj warehouse', fa: 'انبار کرج', de: 'Lager Karadsch' } },
  { id: 'tabriz', name: { en: 'Tabriz warehouse', fa: 'انبار تبریز', de: 'Lager Täbris' } }
];

export const MOCK_PRODUCTS: Product[] = [
  { id: 'product-001', name: 'هدفون بی‌سیم نوا', sku: 'NAVA-1001', categoryId: 'electronics', brandId: 'nava', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 2850000, salePrice: 2490000, purchasePrice: 1900000, currency: 'IRR', inventory: { quantity: 24, minimumQuantity: 5, warehouseId: 'tehran', status: 'in-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'published', showOnHomepage: true, featured: true },
  { id: 'product-002', name: 'چراغ رومیزی چوبی', sku: 'MEHR-2040', categoryId: 'home', brandId: 'mehr', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 1680000, salePrice: null, purchasePrice: 970000, currency: 'IRR', inventory: { quantity: 8, minimumQuantity: 3, warehouseId: 'karaj', status: 'in-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'published', showOnHomepage: false, featured: false },
  { id: 'product-003', name: 'کیف دستی درسا', sku: 'DORSA-0312', categoryId: 'fashion', brandId: 'dorsa', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 4200000, salePrice: 3850000, purchasePrice: 2800000, currency: 'IRR', inventory: { quantity: 3, minimumQuantity: 5, warehouseId: 'tehran', status: 'in-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'published', showOnHomepage: true, featured: false },
  { id: 'product-004', name: 'ماگ سرامیکی آبی', sku: 'HOME-1004', categoryId: 'home', brandId: 'other', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 395000, salePrice: null, purchasePrice: 210000, currency: 'IRR', inventory: { quantity: 0, minimumQuantity: 8, warehouseId: 'tabriz', status: 'out-of-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'draft', showOnHomepage: false, featured: false },
  { id: 'product-005', name: 'دفتر یادداشت روزانه', sku: 'BOOK-2055', categoryId: 'books', brandId: 'mehr', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 245000, salePrice: 215000, purchasePrice: 135000, currency: 'IRR', inventory: { quantity: 62, minimumQuantity: 10, warehouseId: 'tehran', status: 'in-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'published', showOnHomepage: false, featured: true },
  { id: 'product-006', name: 'کرم مراقبت پوست', sku: 'CARE-3006', categoryId: 'beauty', brandId: 'nava', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 890000, salePrice: null, purchasePrice: 520000, currency: 'IRR', inventory: { quantity: 14, minimumQuantity: 4, warehouseId: 'karaj', status: 'in-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'inactive', showOnHomepage: false, featured: false },
  { id: 'product-007', name: 'اشتراک آموزش طراحی', sku: 'DIGI-4007', categoryId: 'books', brandId: null, type: 'digital', shortDescription: '', fullDescription: '', regularPrice: 1250000, salePrice: null, purchasePrice: null, currency: 'IRR', inventory: null, mainImage: null, galleryImages: [], publicationStatus: 'published', showOnHomepage: true, featured: true },
  { id: 'product-008', name: 'خدمات نصب و راه‌اندازی', sku: 'SERV-5008', categoryId: 'electronics', brandId: null, type: 'service', shortDescription: '', fullDescription: '', regularPrice: 750000, salePrice: null, purchasePrice: null, currency: 'IRR', inventory: null, mainImage: null, galleryImages: [], publicationStatus: 'draft', showOnHomepage: false, featured: false }
];

export const EXISTING_PRODUCT_SKUS: readonly string[] = MOCK_PRODUCTS.map(product => product.sku);
