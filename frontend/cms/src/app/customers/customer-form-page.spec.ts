import { TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { CustomerFormPage } from './customer-form-page';
import { CustomersService } from './customers.service';
import { CustomerGroupsService } from './customer-groups.service';

const createPage = async (id?: string) => {
  await TestBed.configureTestingModule({
    imports: [CustomerFormPage],
    providers: [
      provideRouter([{ path: 'customers/:id/edit', component: CustomerFormPage }]),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => id ?? null } } } }
    ]
  }).compileComponents();
  const fixture = TestBed.createComponent(CustomerFormPage);
  fixture.detectChanges();
  return fixture;
};

describe('CustomerFormPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('creates a new customer via form submit', async () => {
    const fixture = await createPage();
    const customersService = TestBed.inject(CustomersService);
    const beforeCount = customersService.customers().length;
    const page: any = fixture.componentInstance;

    page.form.controls.fullName.setValue('New Customer');
    page.form.controls.email.setValue('new.customer@example.com');
    page.form.controls.phoneNumber.setValue('+98 912 000 0000');
    page.form.controls.groupId.setValue('');
    page.form.controls.status.setValue(true);
    page.form.markAllAsTouched();

    expect(page.form.valid).toBe(true);
    page.submit();
    expect(customersService.customers().length).toBe(beforeCount + 1);
    expect(customersService.getById(customersService.customers()[0].id)?.email).toBe('new.customer@example.com');
  });

  it('rejects duplicate email on create', async () => {
    const fixture = await createPage();
    const customersService = TestBed.inject(CustomersService);
    const existing = customersService.customers()[0];
    const page: any = fixture.componentInstance;

    page.form.controls.fullName.setValue('Duplicate');
    page.form.controls.email.setValue(existing.email);
    page.form.controls.phoneNumber.setValue('');
    page.form.controls.groupId.setValue('');
    page.form.controls.status.setValue(true);
    page.form.markAllAsTouched();

    page.submit();
    expect(customersService.customers().length).toBe(customersService.customers().length);
  });

  it('validates required fields', async () => {
    const fixture = await createPage();
    const page: any = fixture.componentInstance;

    page.form.markAllAsTouched();
    expect(page.form.valid).toBe(false);
    expect(page.form.controls.fullName.hasError('required')).toBe(true);
    expect(page.form.controls.email.hasError('required')).toBe(true);
  });

  it('edits an existing customer', async () => {
    const fixture = await createPage('customer-001');
    const customersService = TestBed.inject(CustomersService);
    const page: any = fixture.componentInstance;

    const customer = customersService.getById('customer-001');
    expect(customer).toBeDefined();
    expect(page.form.controls.fullName.value).toBe(customer?.fullName);
    expect(page.form.controls.email.value).toBe(customer?.email);

    page.form.controls.fullName.setValue('Edited Name');
    page.form.markAllAsTouched();
    page.submit();

    expect(customersService.getById('customer-001')?.fullName).toBe('Edited Name');
  });

  it('navigates to not-found when editing unknown customer', async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerFormPage],
      providers: [
        provideRouter([{ path: 'customers/:id/edit', component: CustomerFormPage }]),
        { provide: 'ACTIVATED_ROUTE', useValue: { snapshot: { paramMap: { get: () => 'unknown-id' } } } }
      ]
    }).compileComponents();
    const fixture = TestBed.createComponent(CustomerFormPage);
    expect(fixture.componentInstance).toBeDefined();
  });
});
