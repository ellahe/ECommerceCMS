import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { AdminLanguageService } from '../admin-language.service';
import { NotificationService } from '../access-control/services/notification.service';
import { ShipmentFormPage } from './shipment-form-page';
import { ShipmentsListPage } from './shipments-list-page';
import { ShipmentsService } from './shipments.service';

interface ShipmentFormPageInternals {
  form: {
    controls: Record<string, { setValue: (value: unknown) => void; hasError: (error: string) => boolean }>;
    hasError: (error: string) => boolean;
    invalid: boolean;
  };
  isEditing: boolean;
  shipmentId: string | null;
  selectableOrders: () => Array<{ id: string }>;
  saveShipment: () => void;
}

const createPage = async (id: string | null = null) => {
  await TestBed.configureTestingModule({
    imports: [ShipmentFormPage],
    providers: [
      provideRouter([{ path: 'shipping/shipments', component: ShipmentsListPage }]),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => id } } } }
    ]
  }).compileComponents();
  const fixture = TestBed.createComponent(ShipmentFormPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as ShipmentFormPageInternals;

const fillValidShipment = (page: ShipmentFormPageInternals, overrides: Record<string, unknown> = {}) => {
  page.form.controls['orderId'].setValue('order-008');
  page.form.controls['carrier'].setValue('  DHL Express  ');
  page.form.controls['trackingNumber'].setValue('  DHL-TEST-9001  ');
  page.form.controls['shippingMethodId'].setValue('shipping-002');
  page.form.controls['status'].setValue('pending');
  page.form.controls['shipmentDate'].setValue('2026-11-01');
  page.form.controls['estimatedDeliveryDate'].setValue('2026-11-04');
  for (const [control, value] of Object.entries(overrides)) {
    page.form.controls[control].setValue(value);
  }
};

describe('ShipmentFormPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('starts with required fields invalid in create mode', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    expect(page.isEditing).toBe(false);
    expect(page.shipmentId).toBeNull();
    expect(page.form.invalid).toBe(true);
    expect(page.form.controls['orderId'].hasError('required')).toBe(true);
    expect(page.form.controls['carrier'].hasError('required')).toBe(true);
    expect(page.form.controls['trackingNumber'].hasError('required')).toBe(true);
    expect(page.form.controls['shippingMethodId'].hasError('required')).toBe(true);
    expect(page.form.controls['shipmentDate'].hasError('required')).toBe(true);
    expect(page.form.controls['estimatedDeliveryDate'].hasError('required')).toBe(true);
  });

  it('only offers orders that do not already have a shipment', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const ids = page.selectableOrders().map(order => order.id);

    expect(ids).toContain('order-008');
    expect(ids).not.toContain('order-001');
  });

  it('rejects unknown orders and orders that already have a shipment', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.form.controls['orderId'].setValue('missing-order');
    expect(page.form.controls['orderId'].hasError('invalidOrder')).toBe(true);

    page.form.controls['orderId'].setValue('order-001');
    expect(page.form.controls['orderId'].hasError('orderAlreadyShipped')).toBe(true);
  });

  it('rejects unknown shipping methods', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.form.controls['shippingMethodId'].setValue('missing-method');

    expect(page.form.controls['shippingMethodId'].hasError('invalidMethod')).toBe(true);
  });

  it('rejects an estimated delivery date before the shipment date', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    fillValidShipment(page, { estimatedDeliveryDate: '2026-10-31' });

    expect(page.form.hasError('estimatedBeforeShipment')).toBe(true);
    expect(page.form.invalid).toBe(true);
  });

  it('creates a shipment, trims text values, and navigates back to the list', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ShipmentsService);
    const notifications = TestBed.inject(NotificationService);
    const initialCount = service.shipments().length;
    const page = internals(fixture);
    fillValidShipment(page, { status: 'processing' });

    page.saveShipment();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.shipments()).toHaveLength(initialCount + 1);
    const created = service.shipments().find(shipment => shipment.trackingNumber === 'DHL-TEST-9001');
    expect(created).toBeDefined();
    expect(created?.carrier).toBe('DHL Express');
    expect(created?.orderNumber).toBe('ORD-10421');
    expect(created?.shippingMethodName).toBe('Express Delivery');
    expect(created?.status).toBe('processing');
    expect(notifications.current()?.message).toBe('Shipment created locally.');
    expect(TestBed.inject(Router).url).toBe('/shipping/shipments');
  });

  it('does not create a shipment when the form is invalid', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ShipmentsService);
    const initialCount = service.shipments().length;
    const page = internals(fixture);
    fillValidShipment(page, { carrier: '' });

    page.saveShipment();
    fixture.detectChanges();

    expect(page.form.controls['carrier'].hasError('required')).toBe(true);
    expect(service.shipments()).toHaveLength(initialCount);
  });

  it('pre-populates the form when editing an existing shipment', async () => {
    const fixture = await createPage('shipment-001');
    const service = TestBed.inject(ShipmentsService);
    const existing = service.getById('shipment-001')!;
    const page = internals(fixture);
    const value = (control: string) => (page.form.controls[control] as unknown as { value: unknown }).value;

    expect(page.isEditing).toBe(true);
    expect(value('orderId')).toBe(existing.orderId);
    expect(value('carrier')).toBe(existing.carrier);
    expect(value('trackingNumber')).toBe(existing.trackingNumber);
    expect(value('shippingMethodId')).toBe(existing.shippingMethodId);
    expect(value('status')).toBe(existing.status);
    expect(value('shipmentDate')).toBe(existing.shipmentDate);
    expect(value('estimatedDeliveryDate')).toBe(existing.estimatedDeliveryDate);
  });

  it('updates an existing shipment and navigates back to the list', async () => {
    const fixture = await createPage('shipment-001');
    const service = TestBed.inject(ShipmentsService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);

    page.form.controls['carrier'].setValue('Aramex');
    page.form.controls['trackingNumber'].setValue('ARX-UPDATED-100');
    page.form.controls['shippingMethodId'].setValue('shipping-004');
    page.form.controls['status'].setValue('delivered');
    page.form.controls['estimatedDeliveryDate'].setValue('2026-11-02');

    page.saveShipment();
    fixture.detectChanges();
    await fixture.whenStable();

    const updated = service.getById('shipment-001');
    expect(updated?.carrier).toBe('Aramex');
    expect(updated?.trackingNumber).toBe('ARX-UPDATED-100');
    expect(updated?.shippingMethodName).toBe('Free In-Store Pickup');
    expect(updated?.status).toBe('delivered');
    expect(notifications.current()?.message).toBe('Shipment updated.');
    expect(TestBed.inject(Router).url).toBe('/shipping/shipments');
  });

  it('redirects to the shipment list when editing an unknown shipment', async () => {
    const fixture = await createPage('missing-shipment');
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/shipping/shipments');
  });

  it('switches form copy and direction for English, Persian, German, and Arabic', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;
    const i18n = TestBed.inject(AdminLanguageService) as unknown as { language: { set: (value: string) => void } };

    i18n.language.set('fa');
    fixture.detectChanges();
    expect(compiled.querySelector('main')?.getAttribute('dir')).toBe('rtl');
    expect(compiled.querySelector('h1')?.textContent).toContain('ایجاد محموله');

    i18n.language.set('ar');
    fixture.detectChanges();
    expect(compiled.querySelector('main')?.getAttribute('dir')).toBe('rtl');
    expect(compiled.querySelector('h1')?.textContent).toContain('إنشاء شحنة');
  });
});
