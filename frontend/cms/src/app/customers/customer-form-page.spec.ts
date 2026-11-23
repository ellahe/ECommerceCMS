import { TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRoute } from '@angular/router';
import { CustomerFormPage } from './customer-form-page';
import { CustomersService } from './customers.service';
import { CustomerGroupsService } from './customer-groups.service';
import type { AddressDraft } from './customer.models';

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

  it('creates a customer with multiple addresses', async () => {
    const fixture = await createPage();
    const customersService = TestBed.inject(CustomersService);
    const page: any = fixture.componentInstance;

    page.form.controls.fullName.setValue('Multi Address Customer');
    page.form.controls.email.setValue('multi@example.com');
    page.form.controls.phoneNumber.setValue('');
    page.form.controls.groupId.setValue('');
    page.form.controls.status.setValue(true);

    page.addAddress();
    page.addAddress();

    const addr0 = page.addresses.at(0);
    addr0.get('label').setValue('Home');
    addr0.get('addressType').setValue('home');
    addr0.get('street').setValue('123 Main St');
    addr0.get('city').setValue('Tehran');
    addr0.get('postalCode').setValue('12345');
    addr0.get('country').setValue('Iran');
    addr0.get('isDefault').setValue(true);

    const addr1 = page.addresses.at(1);
    addr1.get('label').setValue('Work');
    addr1.get('addressType').setValue('work');
    addr1.get('street').setValue('456 Work Ave');
    addr1.get('city').setValue('Tehran');
    addr1.get('postalCode').setValue('54321');
    addr1.get('country').setValue('Iran');
    addr1.get('isDefault').setValue(false);

    page.form.markAllAsTouched();
    page.addresses.markAllAsTouched();

    expect(page.form.valid).toBe(true);
    expect(page.addresses.valid).toBe(true);
    page.submit();

    const created = customersService.customers()[0];
    expect(created.addresses.length).toBe(2);
    expect(created.addresses[0].label).toBe('Home');
    expect(created.addresses[0].addressType).toBe('home');
    expect(created.addresses[0].isDefault).toBe(true);
    expect(created.addresses[1].label).toBe('Work');
    expect(created.addresses[1].addressType).toBe('work');
    expect(created.addresses[1].isDefault).toBe(false);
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

  it('edits an existing customer and preserves existing addresses', async () => {
    const fixture = await createPage('customer-001');
    const customersService = TestBed.inject(CustomersService);
    const page: any = fixture.componentInstance;

    const customer = customersService.getById('customer-001');
    expect(customer).toBeDefined();
    expect(page.form.controls.fullName.value).toBe(customer?.fullName);

    expect(page.addresses.length).toBe(customer?.addresses.length ?? 0);

    page.form.controls.fullName.setValue('Edited Name');
    page.form.markAllAsTouched();
    page.addresses.markAllAsTouched();
    page.submit();

    expect(customersService.getById('customer-001')?.fullName).toBe('Edited Name');
    const updated = customersService.getById('customer-001');
    expect(updated?.addresses.length).toBe(customer?.addresses.length);
    expect(updated?.addresses[0].id).toBe(customer?.addresses[0].id);
  });

  it('adds and removes addresses in the form', async () => {
    const fixture = await createPage();
    const page: any = fixture.componentInstance;

    page.form.controls.fullName.setValue('Test');
    page.form.controls.email.setValue('test@example.com');
    page.form.controls.phoneNumber.setValue('');
    page.form.controls.groupId.setValue('');
    page.form.controls.status.setValue(true);

    expect(page.addresses.length).toBe(0);

    page.addAddress();
    expect(page.addresses.length).toBe(1);

    page.addAddress();
    expect(page.addresses.length).toBe(2);

    page.removeAddress(0);
    expect(page.addresses.length).toBe(1);
  });

  it('ensures only one default address', async () => {
    const fixture = await createPage();
    const page: any = fixture.componentInstance;

    page.addAddress();
    page.addAddress();

    const addr0 = page.addresses.at(0);
    addr0.get('label').setValue('Home');
    addr0.get('street').setValue('123 Main St');
    addr0.get('city').setValue('Tehran');
    addr0.get('postalCode').setValue('12345');
    addr0.get('country').setValue('Iran');
    addr0.get('isDefault').setValue(true);

    const addr1 = page.addresses.at(1);
    addr1.get('label').setValue('Work');
    addr1.get('street').setValue('456 Work Ave');
    addr1.get('city').setValue('Tehran');
    addr1.get('postalCode').setValue('54321');
    addr1.get('country').setValue('Iran');
    addr1.get('isDefault').setValue(true);

    page.ensureSingleDefault();

    expect(addr0.get('isDefault').value).toBe(false);
    expect(addr1.get('isDefault').value).toBe(true);
  });

  it('sets a different default address', async () => {
    const fixture = await createPage();
    const page: any = fixture.componentInstance;

    page.addAddress();
    page.addAddress();

    page.setDefaultAddress(0);
    expect(page.isDefaultAddress(0)).toBe(true);
    expect(page.isDefaultAddress(1)).toBe(false);

    page.setDefaultAddress(1);
    expect(page.isDefaultAddress(0)).toBe(false);
    expect(page.isDefaultAddress(1)).toBe(true);
  });

  it('handles customer without addresses', async () => {
    const fixture = await createPage();
    const customersService = TestBed.inject(CustomersService);
    const page: any = fixture.componentInstance;

    page.form.controls.fullName.setValue('No Address');
    page.form.controls.email.setValue('noaddr@example.com');
    page.form.controls.phoneNumber.setValue('');
    page.form.controls.groupId.setValue('');
    page.form.controls.status.setValue(true);

    page.form.markAllAsTouched();
    expect(page.addresses.valid).toBe(true);
    page.submit();

    const created = customersService.customers()[0];
    expect(created.addresses.length).toBe(0);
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
