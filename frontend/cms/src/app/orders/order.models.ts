import type { CurrencyCode } from '../products/product.models';

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled' | 'refunded';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  email: string;
  phoneNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  currency: CurrencyCode;
  shippingAddress: string;
  note: string;
  createdAt: string;
}

export type OrderDraft = Omit<Order, 'id' | 'orderNumber' | 'createdAt'>;
