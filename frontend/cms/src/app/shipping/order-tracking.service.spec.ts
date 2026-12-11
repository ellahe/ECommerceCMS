import { TestBed } from '@angular/core/testing';
import { OrderTrackingService } from './order-tracking.service';
import { ShipmentsService } from './shipments.service';
import type { ShipmentDraft } from './shipment.models';

describe('OrderTrackingService', () => {
  let tracking: OrderTrackingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    tracking = TestBed.inject(OrderTrackingService);
  });

  it('creates a tracking record for every existing shipment', () => {
    const shipments = TestBed.inject(ShipmentsService);
    expect(tracking.records()).toHaveLength(shipments.shipments().length);
    expect(tracking.records().every(record => record.events.length > 0)).toBe(true);
    expect(tracking.getByShipmentId('shipment-001')?.shipment.orderNumber).toBe('ORD-10428');
    expect(tracking.getByShipmentId('missing-shipment')).toBeUndefined();
  });

  it('derives ordered status history for each shipment status', () => {
    const statusesFor = (shipmentId: string) =>
      tracking.getByShipmentId(shipmentId)!.events.map(event => event.status);

    expect(statusesFor('shipment-004')).toEqual(['pending']);
    expect(statusesFor('shipment-001')).toEqual(['pending', 'processing']);
    expect(statusesFor('shipment-002')).toEqual(['pending', 'processing', 'shipped']);
    expect(statusesFor('shipment-003')).toEqual([
      'pending',
      'processing',
      'shipped',
      'inTransit',
      'outForDelivery',
      'delivered'
    ]);
    expect(statusesFor('shipment-007')).toEqual(['pending', 'processing', 'shipped', 'failed']);
    expect(statusesFor('shipment-005')).toEqual(['pending', 'cancelled']);
  });

  it('sorts timeline events chronologically', () => {
    for (const record of tracking.records()) {
      const timestamps = record.events.map(event => Date.parse(event.timestamp));
      const sorted = [...timestamps].sort((first, second) => first - second);
      expect(timestamps).toEqual(sorted);
    }

    const delivered = tracking.getByShipmentId('shipment-003')!.events;
    expect(delivered[0].timestamp).toBe('2026-10-27T07:45:00.000Z');
    expect(delivered[delivered.length - 1].timestamp).toBe('2026-10-31T16:30:00.000Z');
  });

  it('keeps every event tied to its shipment with a location', () => {
    for (const record of tracking.records()) {
      expect(record.events.every(event => event.shipmentId === record.shipment.id)).toBe(true);
      expect(record.events.every(event => Boolean(event.location))).toBe(true);
    }
  });

  it('handles shipments without a tracking number without dropping events', () => {
    const record = tracking.getByShipmentId('shipment-004')!;

    expect(record.shipment.trackingNumber).toBe('');
    expect(tracking.hasTrackingNumber(record)).toBe(false);
    expect(record.events).toHaveLength(1);
    expect(record.events[0].status).toBe('pending');

    const tracked = tracking.getByShipmentId('shipment-001')!;
    expect(tracking.hasTrackingNumber(tracked)).toBe(true);
  });

  it('lists distinct carriers alphabetically', () => {
    expect(tracking.carriers()).toEqual(['Aramex', 'DHL Express', 'FedEx', 'Post Iran', 'TIPAX']);
  });

  it('reacts when a new shipment is added to the shipments store', () => {
    const shipments = TestBed.inject(ShipmentsService);
    const draft: ShipmentDraft = {
      orderId: 'order-008',
      carrier: 'DHL Express',
      trackingNumber: 'DHL-TRACK-8001',
      shippingMethodId: 'shipping-002',
      status: 'processing',
      shipmentDate: '2026-11-01',
      estimatedDeliveryDate: '2026-11-04'
    };

    const created = shipments.create(draft);
    expect(created).toBeDefined();

    const record = tracking.getByShipmentId(created!.id);
    expect(record).toBeDefined();
    expect(record?.events.map(event => event.status)).toEqual(['pending', 'processing']);
    expect(tracking.records()).toHaveLength(8);
  });
});
