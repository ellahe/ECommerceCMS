import type { CurrencyCode } from '../products/product.models';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'cancelled';
export type PaymentMethod = 'credit-card' | 'debit-card' | 'bank-transfer' | 'wallet' | 'cash-on-delivery';
export type PaymentGateway = 'zarinpal' | 'idpay' | 'paypal' | 'stripe' | 'sadad' | 'sample-gateway';

export interface Payment {
  id: string;
  transactionId: string;
  orderId: string;
  customerId: string;
  customerName: string;
  email: string;
  phoneNumber: string;
  method: PaymentMethod;
  gateway: PaymentGateway;
  amount: number;
  currency: CurrencyCode;
  status: PaymentStatus;
  failureReason?: string;
  gatewayResponse?: string;
  transactionDate: string;
  createdAt: string;
  updatedAt?: string;
}

export type PaymentDraft = Omit<Payment, 'id' | 'transactionId' | 'createdAt' | 'updatedAt'>;
