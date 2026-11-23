import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OrderFormPage } from './order-form-page';
import { CustomersService } from '../customers/customers.service';

describe('OrderFormPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('calculates subtotal and total from selected products and quantities', async () => {
    await TestBed.configureTestingModule({
      imports: [OrderFormPage],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(OrderFormPage);
    const page = fixture.componentInstance as unknown as {
      form: {
        controls: {
          items: { controls: Array<{ controls: { productId: { setValue: (value: string) => void }; quantity: { setValue: (value: number) => void } } }> };
          shippingCost: { setValue: (value: number) => void };
          customerId: { setValue: (value: string) => void };
        };
      };
      subtotal: () => number;
      total: () => number;
      addItem: () => void;
    };
    fixture.detectChanges();
    const firstItem = page.form.controls.items.controls[0];
    firstItem.controls.productId.setValue('product-001');
    firstItem.controls.quantity.setValue(2);
    page.form.controls.shippingCost.setValue(100000);
    fixture.detectChanges();

    expect(page.subtotal()).toBe(4980000);
    expect(page.total()).toBe(5080000);

    page.addItem();
    expect(page.form.controls.items.controls).toHaveLength(2);
  });

  it('requires customer selection', async () => {
    await TestBed.configureTestingModule({
      imports: [OrderFormPage],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(OrderFormPage);
    const page = fixture.componentInstance as unknown as {
      form: {
        controls: {
          customerId: { value: string; setValue: (value: string) => void; markAsTouched: () => void; hasError: (error: string) => boolean };
          customerName: { setValue: (value: string) => void };
          email: { setValue: (value: string) => void };
          phoneNumber: { setValue: (value: string) => void };
          status: { setValue: (value: string) => void };
          paymentStatus: { setValue: (value: string) => void };
          shippingAddress: { setValue: (value: string) => void };
          shippingCost: { setValue: (value: number) => void };
          currency: { setValue: (value: string) => void };
          items: { controls: Array<{ controls: { productId: { setValue: (value: string) => void }; quantity: { setValue: (value: number) => void } } }> };
        };
      };
      submitted: { (): boolean };
    };
    fixture.detectChanges();

    page.form.controls.customerId.setValue('');
    page.form.controls.customerId.markAsTouched();
    expect(page.form.controls.customerId.hasError('required')).toBe(true);

    page.form.controls.customerId.setValue('customer-001');
    expect(page.form.controls.customerId.hasError('required')).toBe(false);
  });

  it('auto-fills customer details when a customer is selected', async () => {
    await TestBed.configureTestingModule({
      imports: [OrderFormPage],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(OrderFormPage);
    const page = fixture.componentInstance as unknown as {
      form: {
        controls: {
          customerId: { setValue: (value: string) => void };
          customerName: { value: string };
          email: { value: string };
          phoneNumber: { value: string };
        };
      };
    };
    fixture.detectChanges();

    page.form.controls.customerId.setValue('customer-001');
    fixture.detectChanges();

    expect(page.form.controls.customerName.value).toBe('سارا احمدی');
    expect(page.form.controls.email.value).toBe('sara.ahmadi@example.com');
    expect(page.form.controls.phoneNumber.value).toBe('+98 912 222 1034');
  });

  it('displays customer label with name and phone', async () => {
    await TestBed.configureTestingModule({
      imports: [OrderFormPage],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(OrderFormPage);
    const page = fixture.componentInstance as unknown as {
      customerLabel: (customerId: string) => string;
    };
    fixture.detectChanges();

    const label = page.customerLabel('customer-002');
    expect(label).toContain('نیما مرادی');
    expect(label).toContain('+98 933 518 2041');
  });

  it('returns empty label for unknown customer', async () => {
    await TestBed.configureTestingModule({
      imports: [OrderFormPage],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(OrderFormPage);
    const page = fixture.componentInstance as unknown as {
      customerLabel: (customerId: string) => string;
    };
    fixture.detectChanges();

    expect(page.customerLabel('unknown-customer')).toBe('');
  });
});
