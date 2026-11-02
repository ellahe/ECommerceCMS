import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OrderFormPage } from './order-form-page';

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
});
