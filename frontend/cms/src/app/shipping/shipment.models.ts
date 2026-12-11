export type ShipmentStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'failed' | 'cancelled';
export type ShipmentStatusFilter = 'all' | ShipmentStatus;

export const SHIPMENT_STATUSES: readonly ShipmentStatus[] = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'failed',
  'cancelled'
];

export interface Shipment {
  id: string;
  shipmentNumber: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  carrier: string;
  trackingNumber: string;
  shippingMethodId: string;
  shippingMethodName: string;
  status: ShipmentStatus;
  shipmentDate: string;
  estimatedDeliveryDate: string;
  createdAt: string;
  updatedAt?: string;
}

export type ShipmentDraft = Pick<
  Shipment,
  'orderId' | 'carrier' | 'trackingNumber' | 'shippingMethodId' | 'status' | 'shipmentDate' | 'estimatedDeliveryDate'
>;
