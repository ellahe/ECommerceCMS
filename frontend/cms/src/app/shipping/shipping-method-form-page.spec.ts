import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { NotificationService } from '../access-control/services/notification.service';
import { ShippingMethodFormPage } from './shipping-method-form-page';
import { ShippingMethodsListPage } from './shipping-methods-list-page';
import { ShippingMethodsService } from './shipping-methods.service';

interface ShippingFormPageInternals {
  form: {
    controls: Record<string, { setValue: (value: unknown) => void; hasError: (error: string) => boolean }>;
    invalid: boolean;
  };
  isEditing: boolean;
  methodId: string | null;
  saveMethod: () => void;
}

const createPage = async (id: string | null = null) => {
  await TestBed.configureTestingModule({
    imports: [ShippingMethodFormPage],
    providers: [
      provideRouter([{ path: 'shipping/methods', component: ShippingMethodsListPage }]),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => id } } } }
    ]
  }).compileComponents();
  const fixture = TestBed.createComponent(ShippingMethodFormPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as ShippingFormPageInternals;

describe('ShippingMethodFormPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('starts with required fields invalid in create mode', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    expect(page.isEditing).toBe(false);
    expect(page.methodId).toBeNull();
    expect(page.form.invalid).toBe(true);
    expect(page.form.controls['name'].hasError('required')).toBe(true);
    expect(page.form.controls['estimatedDeliveryTime'].hasError('required')).toBe(true);
  });

  it('rejects duplicate shipping method names with trimmed, case-insensitive comparison', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.form.controls['name'].setValue('  standard delivery  ');

    expect(page.form.controls['name'].hasError('nameTaken')).toBe(true);
    expect(page.form.invalid).toBe(true);
  });

  it('creates a new shipping method, trims values, and shows a success notification', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ShippingMethodsService);
    const notifications = TestBed.inject(NotificationService);
    const initialCount = service.methods().length;
    const page = internals(fixture);

    page.form.controls['name'].setValue('  Test Shipping  ');
    page.form.controls['description'].setValue('  A local delivery option  ');
    page.form.controls['cost'].setValue(50000);
    page.form.controls['estimatedDeliveryTime'].setValue('  2-3 business days  ');
    page.form.controls['isActive'].setValue(false);

    page.saveMethod();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.methods()).toHaveLength(initialCount + 1);
    const created = service.methods().find(method => method.name === 'Test Shipping');
    expect(created).toBeDefined();
    expect(created?.description).toBe('A local delivery option');
    expect(created?.cost).toBe(50000);
    expect(created?.estimatedDeliveryTime).toBe('2-3 business days');
    expect(created?.isActive).toBe(false);
    expect(notifications.current()?.message).toBe('Shipping method added locally.');
    expect(TestBed.inject(Router).url).toBe('/shipping/methods');
  });

  it('pre-populates the form when editing an existing shipping method', async () => {
    const fixture = await createPage('shipping-001');
    const service = TestBed.inject(ShippingMethodsService);
    const existing = service.getById('shipping-001')!;
    const page = internals(fixture);

    expect(page.isEditing).toBe(true);
    expect(page.form.controls['name']).toBeDefined();
    expect((page.form.controls['name'] as unknown as { value: string }).value).toBe(existing.name);
    expect((page.form.controls['description'] as unknown as { value: string }).value).toBe(existing.description);
    expect((page.form.controls['cost'] as unknown as { value: number }).value).toBe(existing.cost);
    expect((page.form.controls['estimatedDeliveryTime'] as unknown as { value: string }).value).toBe(existing.estimatedDeliveryTime);
    expect((page.form.controls['isActive'] as unknown as { value: boolean }).value).toBe(existing.isActive);
  });

  it('updates an existing shipping method and shows a success notification', async () => {
    const fixture = await createPage('shipping-001');
    const service = TestBed.inject(ShippingMethodsService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);

    page.form.controls['name'].setValue('Standard Delivery Updated');
    page.form.controls['cost'].setValue(60000);
    page.form.controls['isActive'].setValue(false);

    page.saveMethod();
    fixture.detectChanges();
    await fixture.whenStable();

    const updated = service.getById('shipping-001');
    expect(updated?.name).toBe('Standard Delivery Updated');
    expect(updated?.cost).toBe(60000);
    expect(updated?.isActive).toBe(false);
    expect(notifications.current()?.message).toBe('Shipping method updated locally.');
    expect(TestBed.inject(Router).url).toBe('/shipping/methods');
  });

  it('rejects a negative shipping cost without changing the store', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ShippingMethodsService);
    const initialCount = service.methods().length;
    const page = internals(fixture);

    page.form.controls['name'].setValue('Negative Cost Method');
    page.form.controls['cost'].setValue(-1);
    page.form.controls['estimatedDeliveryTime'].setValue('1 day');

    page.saveMethod();
    fixture.detectChanges();

    expect(page.form.controls['cost'].hasError('min')).toBe(true);
    expect(page.form.invalid).toBe(true);
    expect(service.methods()).toHaveLength(initialCount);
  });

  it('redirects to the shipping method list when editing an unknown method', async () => {
    const fixture = await createPage('missing-method');
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/shipping/methods');
  });
});
