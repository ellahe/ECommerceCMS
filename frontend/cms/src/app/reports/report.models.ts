import type { OrderStatus } from '../orders/order.models';

export type { OrderStatus } from '../orders/order.models';

export type ReportPeriod = '7d' | '30d' | '90d' | 'year';
export type ReportGranularity = 'day' | 'week' | 'month';
export type InventoryStatus = 'in-stock' | 'low-stock' | 'out-of-stock';

export const ORDER_STATUS_SEQUENCE: readonly OrderStatus[] = ['pending', 'processing', 'completed', 'cancelled', 'refunded'] as const;

export interface ReportDateRange {
  start: string;
  end: string;
}

export interface ReportOrderLine {
  productId: string;
  quantity: number;
  revenue: number;
}

export interface ReportOrder {
  id: string;
  date: string;
  customerId: string;
  status: OrderStatus;
  total: number;
  lines: ReportOrderLine[];
}

export interface ReportBucket {
  key: string;
  start: string;
  end: string;
  granularity: ReportGranularity;
}

export interface ReportBucketAggregate extends ReportBucket {
  orders: number;
  revenue: number;
}

export interface SalesSummary {
  revenue: number;
  orderCount: number;
  averageOrderValue: number;
}

export interface StatusBreakdownRow {
  status: OrderStatus;
  count: number;
  value: number;
}

export interface ProductPerformanceRow {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  revenue: number;
}

export interface CustomerPerformanceRow {
  customerId: string;
  name: string;
  orders: number;
  value: number;
  firstOrderDate: string;
  isNew: boolean;
}

export interface CustomerSummary {
  uniqueCustomers: number;
  newCustomers: number;
  returningCustomers: number;
}

export interface CustomerGrowthPoint {
  key: string;
  start: string;
  newCustomers: number;
  returningCustomers: number;
}

export interface ReportOrderFilters {
  categoryId?: string;
  status?: OrderStatus | 'all';
  groupId?: string;
}

export interface InventoryRow {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  minimumQuantity: number;
  warehouseId: string | null;
  value: number;
  soldInPeriod: number;
  status: InventoryStatus;
}

export interface WarehouseStockRow {
  warehouseId: string;
  units: number;
  value: number;
}

export interface InventorySummary {
  totalUnits: number;
  totalValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  rows: InventoryRow[];
  warehouses: WarehouseStockRow[];
}
