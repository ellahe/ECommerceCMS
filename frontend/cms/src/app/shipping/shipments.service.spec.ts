import { TestBed } from '@angular/core/testing';
import type { ShipmentDraft } from './shipment.models';
import { ShipmentsService } from './shipments.service';

const draft = (overrides: Partial<ShipmentDraft> = {}): ShipmentDraft => ({
  orderId: 'order-008',
  carrier: 'DHL Express',
  trackingNumber: 'DHL-TEST-0001',
  shippingMethodId: 'shipping-006',
  status: 'pending',
  shipmentDate: '2026-11-01',
  estimatedDeliveryDate: '2026-11-05',
  ...overrides
});

describe('ShipmentsService', () => {
  let shipments: ShipmentsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    shipments = TestBed.inject(ShipmentsService);
  });

  it('serves the seeded shipments and resolves them by id', () => {
    expect(shipments.shipments()).toHaveLength(7);
    expect(shipments.getById('shipment-001')?.carrier).toBe('TIPAX');
    expect(shipments.getById('missing-shipment')).toBeUndefined();
  });

  it('validates order and shipping method references', () => {
    expect(shipments.orderExists('order-001')).toBe(true);
    expect(shipments.orderExists('missing-order')).toBe(false);
    expect(shipments.methodExists('shipping-001')).toBe(true);
    expect(shipments.methodExists('missing-method')).toBe(false);
  });

  it('creates a shipment for an existing order and method', () => {
    const created = shipments.create(draft());

    expect(created).toBeDefined();
    expect(created?.shipmentNumber).toBe('SHP-5008');
    expect(created?.orderNumber).toBe('ORD-10421');
    expect(created?.customerName).toBe('آرمان رضایی');
    expect(created?.shippingMethodName).toBe('International Shipping');
    expect(created?.trackingNumber).toBe('DHL-TEST-0001');
    expect(shipments.shipments()).toHaveLength(8);
  });

  it('rejects shipments for unknown orders or methods and duplicate orders', () => {
    expect(shipments.create(draft({ orderId: 'missing-order' }))).toBeUndefined();
    expect(shipments.create(draft({ shippingMethodId: 'missing-method' }))).toBeUndefined();
    expect(shipments.create(draft({ orderId: 'order-001' }))).toBeUndefined();
    expect(shipments.shipments()).toHaveLength(7);
  });

  it('updates shipment details while preserving the shipment number and creation date', () => {
    const original = shipments.getById('shipment-001')!;

    const updated = shipments.update('shipment-001', draft({
      orderId: 'order-001',
      carrier: 'Aramex',
      trackingNumber: 'ARX-UPDATED-01',
      shippingMethodId: 'shipping-004',
      status: 'shipped',
      shipmentDate: '2026-10-30',
      estimatedDeliveryDate: '2026-11-04'
    }));

    expect(updated?.carrier).toBe('Aramex');
    expect(updated?.shippingMethodName).toBe('Free In-Store Pickup');
    expect(updated?.status).toBe('shipped');
    expect(updated?.shipmentNumber).toBe(original.shipmentNumber);
    expect(updated?.createdAt).toBe(original.createdAt);
    expect(updated?.updatedAt).toBeDefined();
    expect(shipments.getById('shipment-001')?.trackingNumber).toBe('ARX-UPDATED-01');
  });

  it('rejects updates for unknown shipments or orders already shipped elsewhere', () => {
    expect(shipments.update('missing-shipment', draft())).toBeUndefined();
    expect(shipments.update('shipment-001', draft({ orderId: 'order-002' }))).toBeUndefined();
    expect(shipments.getById('shipment-001')?.orderId).toBe('order-001');
  });

  it('moves a shipment through the supported statuses', () => {
    expect(shipments.setStatus('shipment-004', 'shipped')?.status).toBe('shipped');
    expect(shipments.setStatus('shipment-004', 'delivered')?.status).toBe('delivered');
    expect(shipments.setStatus('shipment-004', 'failed')?.status).toBe('failed');
    expect(shipments.setStatus('shipment-004', 'cancelled')?.status).toBe('cancelled');
    expect(shipments.getById('shipment-004')?.status).toBe('cancelled');
  });

  it('ignores unknown shipments and unsupported statuses', () => {
    expect(shipments.setStatus('missing-shipment', 'shipped')).toBeUndefined();
    expect(shipments.setStatus('shipment-001', 'teleported' as never)).toBeUndefined();
    expect(shipments.getById('shipment-001')?.status).toBe('processing');
  });

  it('detects whether an order already has a shipment, excluding the edited shipment', () => {
    expect(shipments.orderHasShipment('order-001')).toBe(true);
    expect(shipments.orderHasShipment('order-001', 'shipment-001')).toBe(false);
    expect(shipments.orderHasShipment('order-008')).toBe(false);
  });
});
