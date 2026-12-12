import type { Shipment } from './shipment.models';

export type TrackingEventStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'inTransit'
  | 'outForDelivery'
  | 'delivered'
  | 'failed'
  | 'cancelled';

export interface TrackingEvent {
  id: string;
  shipmentId: string;
  status: TrackingEventStatus;
  timestamp: string;
  location?: string;
}

export interface TrackingRecord {
  shipment: Shipment;
  events: TrackingEvent[];
}
