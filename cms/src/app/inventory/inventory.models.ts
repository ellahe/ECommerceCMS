import type { Product } from '../products/product.models';

export type StockOverviewStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

export interface StockOverviewRow {
  product: Product;
  availableStock: number | null;
  status: StockOverviewStatus;
}
