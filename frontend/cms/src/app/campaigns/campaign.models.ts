export type CampaignStatus = 'active' | 'inactive' | 'expired' | 'scheduled';
export type CampaignScope = 'order' | 'products' | 'categories';

export interface CampaignDiscountReference {
  discountId: string;
  code: string;
  name: string;
  type: 'percentage' | 'fixed' | 'free-shipping';
  value: number;
}

export interface Campaign {
  id: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  scope: CampaignScope;
  productIds?: string[];
  categoryIds?: string[];
  discounts: CampaignDiscountReference[];
  createdAt: string;
  updatedAt?: string;
}

export type CampaignDraft = Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'>;
