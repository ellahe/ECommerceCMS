import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CustomerListPage } from './customer-list-page';
import { CustomersService } from './customers.service';
import { CustomerGroupsService } from './customer-groups.service';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [CustomerListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(CustomerListPage);
  fixture.detectChanges();
  return fixture;
};

describe('CustomerListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('renders customer rows from CustomersService', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;
    const rows = compiled.querySelectorAll('tbody tr');
    expect(rows.length).toBeGreaterThan(0);
  });

  it('displays customer full names and emails', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;
    const customersService = TestBed.inject(CustomersService);
    const firstCustomer = customersService.customers()[0];

    const nameCells = compiled.querySelectorAll('tbody td:nth-child(1) strong');
    expect(Array.from(nameCells).map(cell => cell.textContent?.trim())).toContain(firstCustomer.fullName);

    const emailCells = compiled.querySelectorAll('tbody td:nth-child(2)');
    expect(Array.from(emailCells).map(cell => cell.textContent?.trim())).toContain(firstCustomer.email);
  });

  it('filters customers by search term', async () => {
    const fixture = await createPage();
    const customersService = TestBed.inject(CustomersService);
    const firstCustomer = customersService.customers()[0];
    const firstName = firstCustomer.fullName.split(' ')[0];

    const page = fixture.componentInstance as unknown as { searchTerm: () => string; updateSearch: (event: Event) => void };
    const compiled = fixture.nativeElement as HTMLElement;

    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    searchInput.value = firstName;
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const visibleRows = compiled.querySelectorAll('tbody tr');
    expect(visibleRows.length).toBeGreaterThan(0);
    expect(visibleRows.length).toBeLessThanOrEqual(customersService.customers().length);
  });

  it('filters customers by group', async () => {
    const fixture = await createPage();
    const groupsService = TestBed.inject(CustomerGroupsService);
    const firstGroup = groupsService.groups()[0];

    const page = fixture.componentInstance as unknown as { groupFilter: () => string; updateGroupFilter: (event: Event) => void };
    const compiled = fixture.nativeElement as HTMLElement;

    const groupSelect = compiled.querySelector('select') as HTMLSelectElement;
    groupSelect.value = firstGroup.id;
    groupSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const visibleRows = compiled.querySelectorAll('tbody tr');
    expect(visibleRows.length).toBeGreaterThan(0);
  });

  it('toggles customer active status', async () => {
    const fixture = await createPage();
    const customersService = TestBed.inject(CustomersService);
    const page = fixture.componentInstance as unknown as { toggleStatus: (customer: { id: string; isActive: boolean }) => void };
    const compiled = fixture.nativeElement as HTMLElement;

    const customer = customersService.customers()[0];
    const originalStatus = customer.isActive;

    page.toggleStatus(customer);
    expect(customersService.getById(customer.id)?.isActive).toBe(!originalStatus);
  });

  it('shows empty state when no customers match filters', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    searchInput.value = 'zzznonexistent';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.querySelector('.empty-state')).toBeTruthy();
    expect(compiled.querySelector('tbody tr')).toBeNull();
  });

  it('displays pagination controls', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;
    const pagination = compiled.querySelector('.pagination-bar');
    expect(pagination).toBeTruthy();
  });
});
