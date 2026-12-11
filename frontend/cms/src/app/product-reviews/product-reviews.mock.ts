import type { ProductReview } from './product-review.models';

export const MOCK_PRODUCT_REVIEWS: ProductReview[] = [
  {
    id: 'review-001',
    productId: 'product-001',
    productName: { en: 'Nava Wireless Headphones', fa: 'هدفون بی‌سیم نوا', de: 'Nava Kabellose Kopfhörer', ar: 'سماعات نوا اللاسلكية' },
    customerId: 'customer-001',
    customerName: 'سارا احمدی',
    rating: 5,
    title: 'Excellent battery life',
    comment: 'The battery easily lasts a full day and the sound stays clear at higher volumes.',
    status: 'pending',
    createdAt: '2026-11-24T09:15:00.000Z'
  },
  {
    id: 'review-002',
    productId: 'product-002',
    productName: { en: 'Wooden Desk Lamp', fa: 'چراغ رومیزی چوبی', de: 'Holz-Schreibtischlampe', ar: 'مصباح مكتب خشبي' },
    customerId: 'customer-002',
    customerName: 'نیما مرادی',
    rating: 4,
    title: 'Warm light for evening work',
    comment: 'The wooden finish looks great and the warm light is comfortable for long reading sessions.',
    status: 'approved',
    createdAt: '2026-11-21T14:40:00.000Z'
  },
  {
    id: 'review-003',
    productId: 'product-003',
    productName: { en: 'Dorsa Handbag', fa: 'کیف دستی درسا', de: 'Dorsa Handtasche', ar: 'حقيبة درسا اليدوية' },
    customerId: 'customer-003',
    customerName: 'مریم کریمی',
    rating: 2,
    title: 'Sturdy everyday bag',
    comment: 'The leather feels durable and the inner pockets keep my essentials organized.',
    status: 'rejected',
    createdAt: '2026-11-18T11:05:00.000Z'
  },
  {
    id: 'review-004',
    productId: 'product-004',
    productName: { en: 'Blue Ceramic Mug', fa: 'ماگ سرامیکی آبی', de: 'Blaue Keramiktasse', ar: 'كوب سيراميك أزرق' },
    customerId: 'customer-004',
    customerName: 'پرهام نادری',
    rating: 5,
    title: 'Lovely color and finish',
    comment: 'The glaze is even and the mug keeps coffee warm longer than expected.',
    status: 'pending',
    createdAt: '2026-11-16T16:20:00.000Z'
  },
  {
    id: 'review-005',
    productId: 'product-005',
    productName: { en: 'Daily Notebook', fa: 'دفتر یادداشت روزانه', de: 'Tägliches Notizbuch', ar: 'دفتر ملاحظات يومي' },
    customerId: 'customer-005',
    customerName: 'نگار فلاح',
    rating: 4,
    title: 'Great paper quality',
    comment: 'Pages handle fountain ink without bleeding and the binding lies flat.',
    status: 'approved',
    createdAt: '2026-11-12T08:50:00.000Z'
  },
  {
    id: 'review-006',
    productId: 'product-006',
    productName: { en: 'Skin Care Cream', fa: 'کرم مراقبت پوست', de: 'Hautpflegecreme', ar: 'كريم العناية بالبشرة' },
    customerId: 'customer-006',
    customerName: 'کیان صادقی',
    rating: 3,
    title: 'Gentle on sensitive skin',
    comment: 'Absorbs quickly and did not cause any irritation after two weeks.',
    status: 'pending',
    createdAt: '2026-11-09T19:30:00.000Z'
  },
  {
    id: 'review-007',
    productId: 'product-007',
    productName: { en: 'Design Course Subscription', fa: 'اشتراک آموزش طراحی', de: 'Design-Kurs-Abo', ar: 'اشتراك دورة التصميم' },
    customerId: 'customer-007',
    customerName: 'هلیا موسوی',
    rating: 1,
    title: 'Practical lessons',
    comment: 'The projects are well structured and the instructor explains each step clearly.',
    status: 'rejected',
    createdAt: '2026-11-05T10:10:00.000Z'
  },
  {
    id: 'review-008',
    productId: 'product-008',
    productName: { en: 'Installation & Setup Service', fa: 'خدمات نصب و راه‌اندازی', de: 'Installations- & Einrichtungsservice', ar: 'خدمة التركيب والإعداد' },
    customerId: 'customer-008',
    customerName: 'آرمان رضایی',
    rating: 5,
    title: 'Fast and professional',
    comment: 'The technician arrived on time and finished the setup without any issues.',
    status: 'approved',
    createdAt: '2026-10-30T13:25:00.000Z'
  },
  {
    id: 'review-009',
    productId: 'product-001',
    productName: { en: 'Nava Wireless Headphones', fa: 'هدفون بی‌سیم نوا', de: 'Nava Kabellose Kopfhörer', ar: 'سماعات نوا اللاسلكية' },
    customerId: 'customer-001',
    customerName: 'سارا احمدی',
    rating: 4,
    title: 'Comfortable for long calls',
    comment: 'The ear cushions stay comfortable during long meetings and pairing is quick.',
    status: 'pending',
    createdAt: '2026-10-26T07:45:00.000Z'
  }
];
