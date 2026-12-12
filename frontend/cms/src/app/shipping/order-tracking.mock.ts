import type { Shipment, ShipmentStatus } from './shipment.models';
import type { TrackingEvent, TrackingEventStatus } from './order-tracking.models';

const STATUS_SEQUENCE: Record<ShipmentStatus, readonly TrackingEventStatus[]> = {
  pending: ['pending'],
  processing: ['pending', 'processing'],
  shipped: ['pending', 'processing', 'shipped'],
  delivered: ['pending', 'processing', 'shipped', 'inTransit', 'outForDelivery', 'delivered'],
  failed: ['pending', 'processing', 'shipped', 'failed'],
  cancelled: ['pending', 'cancelled']
};

const EVENT_LOCATIONS: Record<TrackingEventStatus, string> = {
  pending: 'Tehran',
  processing: 'Tehran hub',
  shipped: 'Tehran hub',
  inTransit: 'Istanbul',
  outForDelivery: 'Local facility',
  delivered: 'Customer address',
  failed: 'Local facility',
  cancelled: 'Tehran hub'
};

const ONE_HOUR = 60 * 60 * 1000;

const shipmentEnd = (shipment: Shipment): number => {
  if (shipment.updatedAt) {
    return Date.parse(shipment.updatedAt);
  }
  return Date.parse(`${shipment.shipmentDate}T18:00:00.000Z`);
};

export const buildTrackingEvents = (shipment: Shipment): TrackingEvent[] => {
  const statuses = STATUS_SEQUENCE[shipment.status];
  const start = Date.parse(shipment.createdAt);
  const end = Math.max(shipmentEnd(shipment), start + ONE_HOUR);
  const step = statuses.length > 1 ? (end - start) / (statuses.length - 1) : 0;

  return statuses.map((status, index) => ({
    id: `${shipment.id}-event-${index + 1}`,
    shipmentId: shipment.id,
    status,
    timestamp: new Date(start + step * index).toISOString(),
    location: EVENT_LOCATIONS[status]
  }));
};
