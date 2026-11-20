import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { StockInPage } from './stock-in-page';
import { StockInService } from './stock-in.service';
import { ProductsService } from '../products/products.service';
import { NotificationService } from '../access-control/services/notification.service';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [StockInPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(StockInPage);
  fixture.detectChanges();
  return fixture;
};

describe('StockInPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('creates the page and exposes trackable products with inventory', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      trackableProducts: () => Array<{ id: string; name: string; sku: string }>;
    };

    const products = page.trackableProducts();
    expect(products.length).toBeGreaterThan(0);
    expect(products.some(p => p.id === 'product-001')).toBe(true);
    expect(products.some(p => p.id === 'product-007')).toBe(false);
  });

  it('validates required product and positive quantity before recording', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      form: { valid: boolean; invalid: boolean; controls: { productId: { setValue: (v: string) => void; value: string }; quantity: { setValue: (v: number) => void; value: number } } };
      submitted: () => boolean;
      submit: () => void;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    expect(page.form.valid).toBe(false);
    expect(page.form.invalid).toBe(true);

    page.form.controls.productId.setValue('product-001');
    page.form.controls.quantity.setValue(0);
    page.submit();
    fixture.detectChanges();

    expect(page.submitted()).toBe(true);
    expect(page.form.invalid).toBe(true);
    const error = compiled.querySelector('.field-error');
    expect(error?.textContent).toContain('Quantity must be at least one');
  });

  it('records a stock-in draft transaction without changing stock', async () => {
    const fixture = await createPage();
    const productsService = TestBed.inject(ProductsService);
    const page = fixture.componentInstance as unknown as {
      form: { controls: { productId: { setValue: (v: string) => void; value: string }; quantity: { setValue: (v: number) => void; value: number }; unitCost: { setValue: (v: number | null) => void; value: number | null }; reference: { setValue: (v: string) => void; value: string }; notes: { setValue: (v: string) => void; value: string } }; valid: boolean };
      submit: () => void;
    };

    const productBefore = productsService.getById('product-001')!;
    const quantityBefore = productBefore.inventory!.quantity;

    page.form.controls.productId.setValue('product-001');
    page.form.controls.quantity.setValue(10);
    page.form.controls.unitCost.setValue(200000);
    page.form.controls.reference.setValue('REF-001');
    page.form.controls.notes.setValue('Restock');
    expect(page.form.valid).toBe(true);

    page.submit();
    fixture.detectChanges();

    const productAfter = productsService.getById('product-001');
    expect(productAfter!.inventory!.quantity).toBe(quantityBefore);

    const stockInService = TestBed.inject(StockInService);
    const transactions = stockInService.stockInTransactions();
    expect(transactions.length).toBe(1);
    expect(transactions[0].status).toBe('draft');
  });

  it('shows success notification and resets form after recording', async () => {
    const fixture = await createPage();
    const notifications = TestBed.inject(NotificationService);
    const page = fixture.componentInstance as unknown as {
      form: { controls: { productId: { setValue: (v: string) => void; value: string }; quantity: { setValue: (v: number) => void; value: number } }; valid: boolean };
      submit: () => void;
      submitted: () => boolean;
    };

    page.form.controls.productId.setValue('product-002');
    page.form.controls.quantity.setValue(5);
    page.submit();

    expect(notifications.current()?.kind).toBe('success');
    expect(page.form.controls.productId.value).toBe('');
    expect(page.form.controls.quantity.value).toBe(1);
    expect(page.submitted()).toBe(false);
  });

  it('shows error notification when product has no inventory', async () => {
    const fixture = await createPage();
    const notifications = TestBed.inject(NotificationService);
    const page = fixture.componentInstance as unknown as {
      form: { controls: { productId: { setValue: (v: string) => void; value: string }; quantity: { setValue: (v: number) => void; value: number } }; valid: boolean };
      submit: () => void;
    };

    page.form.controls.productId.setValue('product-007');
    page.form.controls.quantity.setValue(5);
    expect(page.form.valid).toBe(true);

    page.submit();

    expect(notifications.current()?.kind).toBe('error');
    expect(notifications.current()?.message).toBe('Unable to record stock in');
  });

  it('starts editing a draft transaction and populates the form', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      isEditing: () => boolean;
      startEdit: (t: { id: string; productId: string; quantity: number; unitCost: number | null; reference: string | null; notes: string | null; status: string }) => void;
      form: { controls: { productId: { value: string }; quantity: { value: number }; unitCost: { value: number | null }; reference: { value: string }; notes: { value: string } } };
      editingTransaction: () => { id: string; status: string } | null;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'REF-001', notes: 'Test' });
    const transaction = stockInService.stockInTransactions()[0];

    page.startEdit(transaction);

    expect(page.isEditing()).toBe(true);
    expect(page.form.controls.productId.value).toBe('product-001');
    expect(page.form.controls.quantity.value).toBe(5);
    expect(page.form.controls.unitCost.value).toBe(1000);
    expect(page.form.controls.reference.value).toBe('REF-001');
    expect(page.form.controls.notes.value).toBe('Test');
  });

  it('cannot start editing an approved transaction', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      isEditing: () => boolean;
      startEdit: (t: { id: string; status: string }) => void;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'REF-001', notes: 'Test' });
    stockInService.approve(stockInService.stockInTransactions()[0].id);
    const transaction = stockInService.stockInTransactions()[0];

    page.startEdit(transaction);

    expect(page.isEditing()).toBe(false);
  });

  it('cancels editing and resets the form', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      isEditing: () => boolean;
      startEdit: (t: { id: string; productId: string; quantity: number; unitCost: number | null; reference: string | null; notes: string | null; status: string }) => void;
      cancelEdit: () => void;
      form: { controls: { productId: { value: string }; quantity: { value: number } } };
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'REF-001', notes: 'Test' });
    const transaction = stockInService.stockInTransactions()[0];

    page.startEdit(transaction);
    expect(page.isEditing()).toBe(true);

    page.cancelEdit();
    expect(page.isEditing()).toBe(false);
    expect(page.form.controls.productId.value).toBe('');
    expect(page.form.controls.quantity.value).toBe(1);
  });

  it('updates a draft transaction without changing stock', async () => {
    const fixture = await createPage();
    const productsService = TestBed.inject(ProductsService);
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      startEdit: (t: { id: string; productId: string; quantity: number; unitCost: number | null; reference: string | null; notes: string | null; status: string }) => void;
      form: { controls: { productId: { setValue: (v: string) => void; value: string }; quantity: { setValue: (v: number) => void; value: number }; unitCost: { setValue: (v: number | null) => void; value: number | null }; reference: { setValue: (v: string) => void; value: string }; notes: { setValue: (v: string) => void; value: string } }; valid: boolean };
      submit: () => void;
      isEditing: () => boolean;
      cancelEdit: () => void;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'REF-001', notes: 'Test' });
    const transaction = stockInService.stockInTransactions()[0];
    const quantityBefore = productsService.getById('product-001')!.inventory!.quantity!;

    page.startEdit(transaction);
    page.form.controls.quantity.setValue(15);
    page.submit();
    fixture.detectChanges();

    expect(page.isEditing()).toBe(false);
    const productAfter = productsService.getById('product-001');
    expect(productAfter!.inventory!.quantity).toBe(quantityBefore);

    const updated = stockInService.stockInTransactions()[0];
    expect(updated.quantity).toBe(15);
    expect(updated.status).toBe('draft');
  });

  it('approving a transaction increases stock and locks it', async () => {
    const fixture = await createPage();
    const productsService = TestBed.inject(ProductsService);
    const stockInService = TestBed.inject(StockInService);
    const notifications = TestBed.inject(NotificationService);
    const page = fixture.componentInstance as unknown as {
      approveTransaction: (id: string) => void;
      canEdit: (status: string) => boolean;
    };

    stockInService.record({ productId: 'product-001', quantity: 10, unitCost: 1000, reference: 'REF-001', notes: 'Test' });
    const transaction = stockInService.stockInTransactions()[0];
    const quantityBefore = productsService.getById('product-001')!.inventory!.quantity!;

    page.approveTransaction(transaction.id);
    fixture.detectChanges();

    const productAfter = productsService.getById('product-001');
    expect(productAfter!.inventory!.quantity).toBe(quantityBefore + 10);

    const updated = stockInService.stockInTransactions()[0];
    expect(updated.status).toBe('approved');
    expect(updated.approvedAt).not.toBeNull();
    expect(page.canEdit('approved')).toBe(false);

    expect(notifications.current()?.kind).toBe('success');
  });

  it('cannot approve an already approved transaction', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const productsService = TestBed.inject(ProductsService);
    const notifications = TestBed.inject(NotificationService);
    const page = fixture.componentInstance as unknown as {
      approveTransaction: (id: string) => void;
    };

    stockInService.record({ productId: 'product-001', quantity: 10, unitCost: 1000, reference: 'REF-001', notes: 'Test' });
    const transaction = stockInService.stockInTransactions()[0];
    stockInService.approve(transaction.id);
    const quantityBefore = productsService.getById('product-001')!.inventory!.quantity!;

    page.approveTransaction(transaction.id);
    fixture.detectChanges();

    const productAfter = productsService.getById('product-001');
    expect(productAfter!.inventory!.quantity).toBe(quantityBefore);
    expect(notifications.current()?.kind).toBe('error');
  });

  it('rejects a draft transaction', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const notifications = TestBed.inject(NotificationService);
    const page = fixture.componentInstance as unknown as {
      rejectTransaction: (id: string) => void;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'REF-001', notes: 'Test' });
    const transaction = stockInService.stockInTransactions()[0];

    page.rejectTransaction(transaction.id);
    fixture.detectChanges();

    const updated = stockInService.stockInTransactions()[0];
    expect(updated.status).toBe('rejected');
    expect(notifications.current()?.kind).toBe('success');
  });

  it('submits a draft for approval (draft → pending)', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const notifications = TestBed.inject(NotificationService);
    const page = fixture.componentInstance as unknown as {
      submitForApproval: (id: string) => void;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'REF-001', notes: 'Test' });
    const transaction = stockInService.stockInTransactions()[0];

    page.submitForApproval(transaction.id);
    fixture.detectChanges();

    const updated = stockInService.stockInTransactions()[0];
    expect(updated.status).toBe('pending');
    expect(notifications.current()?.kind).toBe('success');
  });

  it('reopens a rejected transaction (rejected → draft)', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const notifications = TestBed.inject(NotificationService);
    const page = fixture.componentInstance as unknown as {
      reopenTransaction: (id: string) => void;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'REF-001', notes: 'Test' });
    const transaction = stockInService.stockInTransactions()[0];
    stockInService.reject(transaction.id);

    page.reopenTransaction(transaction.id);
    fixture.detectChanges();

    const updated = stockInService.stockInTransactions()[0];
    expect(updated.status).toBe('draft');
    expect(notifications.current()?.kind).toBe('success');
  });

  it('exposes status filter and filters transactions', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      setStatusFilter: (status: string) => void;
      filteredTransactions: () => Array<{ status: string }>;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'REF-001', notes: 'Draft 1' });
    stockInService.record({ productId: 'product-002', quantity: 3, unitCost: 1000, reference: 'REF-002', notes: 'Draft 2' });
    const t2 = stockInService.stockInTransactions()[1];
    stockInService.approve(t2.id);

    expect(page.filteredTransactions().length).toBe(2);

    page.setStatusFilter('approved');
    expect(page.filteredTransactions().length).toBe(1);
    expect(page.filteredTransactions()[0].status).toBe('approved');

    page.setStatusFilter('draft');
    expect(page.filteredTransactions().length).toBe(1);
    expect(page.filteredTransactions()[0].status).toBe('draft');
  });
});
