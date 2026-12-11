import type { LocalizedLabel } from '../navigation/admin-menu.config';

export type ProductReviewStatus = 'pending' | 'approved' | 'rejected';
export type ProductReviewStatusFilter = ProductReviewStatus | 'all';
export type ProductReviewRatingFilter = 'all' | 1 | 2 | 3 | 4 | 5;

export interface ProductReview {
  id: string;
  productId: string;
  productName: LocalizedLabel;
  customerId: string;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  status: ProductReviewStatus;
  createdAt: string;
}
