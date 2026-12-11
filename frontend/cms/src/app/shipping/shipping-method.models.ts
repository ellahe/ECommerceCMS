export type ShippingMethodStatusFilter = 'all' | 'active' | 'inactive';

export interface ShippingMethod {
  id: string;
  name: string;
  description?: string;
  cost: number;
  estimatedDeliveryTime: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type ShippingMethodDraft = Omit<ShippingMethod, 'id' | 'createdAt' | 'updatedAt'>;
