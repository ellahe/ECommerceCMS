export type DiscountType = 'percentage' | 'fixed' | 'free-shipping';
export type DiscountScope = 'order' | 'products' | 'categories';
export type DiscountStatus = 'active' | 'inactive' | 'expired' | 'scheduled';

export interface Discount {
  id: string;
  name: string;
  code: string;
  description?: string;
  type: DiscountType;
  value: number;
  startDate: string;
  endDate: string;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usagePerCustomer?: number;
  usedCount: number;
  status: DiscountStatus;
  scope: DiscountScope;
  productIds?: string[];
  categoryIds?: string[];
  createdAt: string;
  updatedAt?: string;
}

export type DiscountDraft = Omit<Discount, 'id' | 'createdAt' | 'updatedAt' | 'usedCount'>;
