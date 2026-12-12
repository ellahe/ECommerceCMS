import { Brand, Category, Product, Warehouse, Attribute, Variant } from './product.models';

export const PRODUCT_CATEGORIES: Category[] = [
  { id: 'electronics', name: { en: 'Mobile & accessories', fa: 'موبایل و لوازم جانبی', de: 'Mobilgeräte & Zubehör', ar: 'الهواتف المحمولة وملحقاتها' } },
  { id: 'home', name: { en: 'Home & kitchen', fa: 'خانه و آشپزخانه', de: 'Wohnen & Küche', ar: 'المنزل والمطبخ' } },
  { id: 'fashion', name: { en: 'Clothing & accessories', fa: 'پوشاک و اکسسوری', de: 'Mode & Accessoires', ar: 'الملابس والإكسسوارات' } },
  { id: 'beauty', name: { en: 'Beauty & health', fa: 'زیبایی و سلامت', de: 'Beauty & Gesundheit', ar: 'الجمال والصحة' } },
  { id: 'books', name: { en: 'Books & stationery', fa: 'کتاب و scrittuario', de: 'Bücher & Schreibwaren', ar: 'الكتب واللوازم المكتبية' } }
];

export const PRODUCT_BRANDS: Brand[] = [
  { id: 'nava', name: { en: 'Nava', fa: 'ناوا', de: 'Nava', ar: 'ناوا' }, description: { en: 'Consumer electronics and accessories brand', fa: 'برند Ilکترونیک مدرن و لوازم جانبی', de: 'Marke für Unterhaltungselektronik und Zubehör', ar: 'علامة تجارية للإلكترونيات الاستهلاكية وملحقاتها' }, logoUrl: '', isActive: true },
  { id: 'mehr', name: { en: 'Mehr', fa: 'مهر', de: 'Mehr', ar: 'مهر' }, description: { en: 'Home appliances and lighting brand', fa: 'برند أدوات خانگی و چراغ', de: 'Marke für Haushaltsgeräte und Beleuchtung', ar: 'علامة تجارية للأجهزة المنزلية والإضاءة' }, logoUrl: '', isActive: true },
  { id: 'dorsa', name: { en: 'Dorsa', fa: 'درسا', de: 'Dorsa', ar: 'درسا' }, description: { en: 'Fashion and accessories brand', fa: 'برند پوشاک و اکسسوری', de: 'Modemarke und Accessoires', ar: 'علامة تجارية للأزياء والإكسسوارات' }, logoUrl: '', isActive: true },
  { id: 'other', name: { en: 'Other brands', fa: 'سایر برندها', de: 'Weitere Marken', ar: 'علامات تجارية أخرى' }, description: { en: 'Miscellaneous brands', fa: 'برندهای متنوع', de: 'Verschiedene Marken', ar: 'علامات تجارية متنوعة' }, logoUrl: '', isActive: false }
];

export const PRODUCT_WAREHOUSES: Warehouse[] = [
  { id: 'tehran', name: { en: 'Tehran central warehouse', fa: 'انبار مرکزی تهران', de: 'Zentrallager Teheran', ar: 'المستودع المركزي في طهران' } },
  { id: 'karaj', name: { en: 'Karaj warehouse', fa: 'انبار کرج', de: 'Lager Karadsch', ar: 'مستودع كرج' } },
  { id: 'tabriz', name: { en: 'Tabriz warehouse', fa: 'انبار تبریز', de: 'Lager Täbris', ar: 'مستودع تبريز' } }
];

export const PRODUCT_ATTRIBUTES: Attribute[] = [
  {
    id: 'color',
    name: { en: 'Color', fa: 'رنگ', de: 'Farbe', ar: 'اللون' },
    type: 'select',
    values: [
      { id: 'color-red', value: { en: 'Red', fa: 'قرمز', de: 'Rot', ar: 'أحمر' } },
      { id: 'color-blue', value: { en: 'Blue', fa: 'آبی', de: 'Blau', ar: 'أزرق' } },
      { id: 'color-black', value: { en: 'Black', fa: 'سیاه', de: 'Schwarz', ar: 'أسود' } },
      { id: 'color-white', value: { en: 'White', fa: 'سفید', de: 'Weiß', ar: 'أبيض' } }
    ],
    isActive: true
  },
  {
    id: 'size',
    name: { en: 'Size', fa: 'اندازه', de: 'Größe', ar: 'الحجم' },
    type: 'select',
    values: [
      { id: 'size-s', value: { en: 'Small', fa: 'کوچک', de: 'Klein', ar: 'صغير' } },
      { id: 'size-m', value: { en: 'Medium', fa: 'متوسط', de: 'Mittel', ar: 'متوسط' } },
      { id: 'size-l', value: { en: 'Large', fa: 'بزرگ', de: 'Groß', ar: 'كبير' } },
      { id: 'size-xl', value: { en: 'Extra Large', fa: 'بزرگ‌المثل', de: 'Extra groß', ar: 'كبير جداً' } }
    ],
    isActive: true
  },
  {
    id: 'material',
    name: { en: 'Material', fa: 'ماده', de: 'Material', ar: 'المادة' },
    type: 'multi-select',
    values: [
      { id: 'material-cotton', value: { en: 'Cotton', fa: 'پامبو', de: 'Baumwolle', ar: 'قطن' } },
      { id: 'material-polyester', value: { en: 'Polyester', fa: 'پلیستر', de: 'Polyester', ar: 'بوليستر' } },
      { id: 'material-wool', value: { en: 'Wool', fa: 'صوف', de: 'Wolle', ar: 'صوف' } },
      { id: 'material-leather', value: { en: 'Leather', fa: 'چرم', de: 'Leder', ar: 'جلد' } }
    ],
    isActive: true
  },
  {
    id: 'warranty',
    name: { en: 'Warranty (months)', fa: 'گارانتی (ماه)', de: 'Garantie (Monate)', ar: 'الضمان (أشهر)' },
    type: 'text',
    values: [],
    isActive: true
  },
  {
    id: 'discontinued',
    name: { en: 'Discontinued', fa: 'توقف‌شده', de: 'Eingestellt', ar: 'متوقف' },
    type: 'text',
    values: [],
    isActive: false
  }
];

export const PRODUCT_VARIANTS: Variant[] = [
  {
    id: 'variant-001',
    productId: 'product-001',
    sku: 'NAVA-1001-BLUE-M',
    attributes: { color: 'Blue', size: 'M' },
    regularPrice: 2850000,
    salePrice: 2490000,
    purchasePrice: 1900000,
    inventory: { quantity: 14, minimumQuantity: 5, warehouseId: 'tehran', status: 'in-stock' },
    isActive: true
  },
  {
    id: 'variant-002',
    productId: 'product-001',
    sku: 'NAVA-1001-BLUE-L',
    attributes: { color: 'Blue', size: 'L' },
    regularPrice: 2950000,
    salePrice: 2590000,
    purchasePrice: 1950000,
    inventory: { quantity: 20, minimumQuantity: 5, warehouseId: 'tehran', status: 'in-stock' },
    isActive: true
  },
  {
    id: 'variant-003',
    productId: 'product-001',
    sku: 'NAVA-1001-BLACK-M',
    attributes: { color: 'Black', size: 'M' },
    regularPrice: 2850000,
    salePrice: null,
    purchasePrice: 1900000,
    inventory: { quantity: 8, minimumQuantity: 5, warehouseId: 'tehran', status: 'in-stock' },
    isActive: true
  },
  {
    id: 'variant-004',
    productId: 'product-001',
    sku: 'NAVA-1001-RED-M',
    attributes: { color: 'Red', size: 'M' },
    regularPrice: 2750000,
    salePrice: 2390000,
    purchasePrice: 1850000,
    inventory: { quantity: 3, minimumQuantity: 5, warehouseId: 'tehran', status: 'in-stock' },
    isActive: true
  },
  {
    id: 'variant-005',
    productId: 'product-002',
    sku: 'MEHR-2040-WARM',
    attributes: { color: 'Brown' },
    regularPrice: 1680000,
    salePrice: null,
    purchasePrice: 970000,
    inventory: { quantity: 8, minimumQuantity: 3, warehouseId: 'karaj', status: 'in-stock' },
    isActive: true
  }
];

export const MOCK_PRODUCTS: Product[] = [
  { id: 'product-001', name: 'هدفون بی‌سیم نوا', sku: 'NAVA-1001', categoryId: 'electronics', brandId: 'nava', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 2850000, salePrice: 2490000, purchasePrice: 1900000, currency: 'IRR', inventory: { quantity: 24, minimumQuantity: 5, warehouseId: 'tehran', status: 'in-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'published', showOnHomepage: true, featured: true, attributes: { color: 'Blue', size: 'M' } },
  { id: 'product-002', name: 'چراغ رومیزی چوبی', sku: 'MEHR-2040', categoryId: 'home', brandId: 'mehr', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 1680000, salePrice: null, purchasePrice: 970000, currency: 'IRR', inventory: { quantity: 8, minimumQuantity: 3, warehouseId: 'karaj', status: 'in-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'published', showOnHomepage: false, featured: false },
  { id: 'product-003', name: 'کیف دستی درسا', sku: 'DORSA-0312', categoryId: 'fashion', brandId: 'dorsa', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 4200000, salePrice: 3850000, purchasePrice: 2800000, currency: 'IRR', inventory: { quantity: 3, minimumQuantity: 5, warehouseId: 'tehran', status: 'in-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'published', showOnHomepage: true, featured: false },
  { id: 'product-004', name: 'ماگ سرامیکی آبی', sku: 'HOME-1004', categoryId: 'home', brandId: 'other', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 395000, salePrice: null, purchasePrice: 210000, currency: 'IRR', inventory: { quantity: 0, minimumQuantity: 8, warehouseId: 'tabriz', status: 'out-of-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'draft', showOnHomepage: false, featured: false },
  { id: 'product-005', name: 'دفتر یادداشت روزانه', sku: 'BOOK-2055', categoryId: 'books', brandId: 'mehr', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 245000, salePrice: 215000, purchasePrice: 135000, currency: 'IRR', inventory: { quantity: 62, minimumQuantity: 10, warehouseId: 'tehran', status: 'in-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'published', showOnHomepage: false, featured: true },
  { id: 'product-006', name: 'کرم مراقبت پوست', sku: 'CARE-3006', categoryId: 'beauty', brandId: 'nava', type: 'physical', shortDescription: '', fullDescription: '', regularPrice: 890000, salePrice: null, purchasePrice: 520000, currency: 'IRR', inventory: { quantity: 14, minimumQuantity: 4, warehouseId: 'karaj', status: 'in-stock' }, mainImage: null, galleryImages: [], publicationStatus: 'inactive', showOnHomepage: false, featured: false },
  { id: 'product-007', name: 'اشتراک آموزش طراحی', sku: 'DIGI-4007', categoryId: 'books', brandId: null, type: 'digital', shortDescription: '', fullDescription: '', regularPrice: 1250000, salePrice: null, purchasePrice: null, currency: 'IRR', inventory: null, mainImage: null, galleryImages: [], publicationStatus: 'published', showOnHomepage: true, featured: true },
  { id: 'product-008', name: 'خدمات نصب و راه‌اندازی', sku: 'SERV-5008', categoryId: 'electronics', brandId: null, type: 'service', shortDescription: '', fullDescription: '', regularPrice: 750000, salePrice: null, purchasePrice: null, currency: 'IRR', inventory: null, mainImage: null, galleryImages: [], publicationStatus: 'draft', showOnHomepage: false, featured: false }
];

export const EXISTING_PRODUCT_SKUS: readonly string[] = MOCK_PRODUCTS.map(product => product.sku);
