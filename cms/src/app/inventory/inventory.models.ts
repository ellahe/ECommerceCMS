import type { Product } from '../products/product.models';

export type StockOverviewStatus = 'in-stock' | 'low-stock' | 'out-of-stock';
export type TransactionStatus = 'draft' | 'pending' | 'rejected' | 'approved';

export interface StockOverviewRow {
  product: Product;
  availableStock: number | null;
  status: StockOverviewStatus;
}

export interface StockInTransaction {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: number | null;
  reference: string | null;
  notes: string | null;
  status: TransactionStatus;
  createdAt: string;
  approvedAt: string | null;
}

export interface StockOutTransaction {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  reference: string | null;
  notes: string | null;
  status: TransactionStatus;
  createdAt: string;
  approvedAt: string | null;
}

export interface StockInRecordInput {
  productId: string;
  quantity: number;
  unitCost: number | null;
  reference: string | null;
  notes: string | null;
}

export interface StockOutRecordInput {
  productId: string;
  quantity: number;
  reference: string | null;
  notes: string | null;
}

export type EditableTransactionStatus = 'draft' | 'pending' | 'rejected';
