import type { LocalizedText } from '../access-control/models/access-control.models';
import type { CustomerGroup } from './customer.models';

interface CustomerGroupSeed {
  id: string;
  name: string;
  localizedName: LocalizedText;
  description?: string;
  localizedDescription?: LocalizedText;
  discountPercent: number;
  isActive: boolean;
}

const groupSeeds: CustomerGroupSeed[] = [
  {
    id: 'group-001',
    name: 'VIP',
    localizedName: { en: 'VIP', fa: 'وی‌آی‌پی', de: 'VIP', ar: 'فئة مميزة' },
    description: 'High-value customers with special discounts.',
    localizedDescription: { en: 'High-value customers with special discounts.', fa: 'مشتریان با ارزش با تخفیف‌های ویژه.', de: 'Hohe-Kunden mit besonderen Rabatten.', ar: 'عملاء ذوي قيمة عالية مع خصومات خاصة.' },
    discountPercent: 15,
    isActive: true
  },
  {
    id: 'group-002',
    name: 'Regular',
    localizedName: { en: 'Regular', fa: 'معمولی', de: 'Regulär', ar: 'عادي' },
    description: 'Standard retail customers.',
    localizedDescription: { en: 'Standard retail customers.', fa: 'مشتریان معمولی فروشگاه.', de: 'Standard-Kunden.', ar: 'عملاء التجزئة القياسيون.' },
    discountPercent: 0,
    isActive: true
  },
  {
    id: 'group-003',
    name: 'Wholesale',
    localizedName: { en: 'Wholesale', fa: 'خردفروش', de: 'Großhandel', ar: 'جملة' },
    description: 'Bulk purchase customers.',
    localizedDescription: { en: 'Bulk purchase customers.', fa: 'مشتریان خرید량을.', de: 'Großabnehmer.', ar: 'عملاء الشراء بالجملة.' },
    discountPercent: 25,
    isActive: true
  }
];

export const MOCK_CUSTOMER_GROUPS: CustomerGroup[] = groupSeeds.map(seed => ({
  id: seed.id,
  name: seed.name,
  localizedName: seed.localizedName,
  description: seed.description,
  localizedDescription: seed.localizedDescription,
  discountPercent: seed.discountPercent,
  isActive: seed.isActive
}));
