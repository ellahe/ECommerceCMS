import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { StockHistoryPage } from './stock-history-page';
import { StockInService } from './stock-in.service';
import { StockOutService } from './stock-out.service';
import { ProductsService } from '../products/products.service';
import type { TransactionStatus } from './inventory.models';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [StockHistoryPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(StockHistoryPage);
  fixture.detectChanges();
  return fixture;
};

describe('StockHistoryPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('combines stock in and stock out transactions in one list', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const stockOutService = TestBed.inject(StockOutService);
    const page = fixture.componentInstance as unknown as {
      allTransactions: () => Array<{ type: string; product: string }>;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'IN-001', notes: 'In' });
    stockOutService.record({ productId: 'product-002', quantity: 3, reference: 'OUT-001', notes: 'Out' });

    const all = page.allTransactions();
    expect(all.length).toBe(2);
    expect(all.some(t => t.type === 'stock-in' && t.product === 'هدفون بی‌سیم نوا')).toBe(true);
    expect(all.some(t => t.type === 'stock-out' && t.product === 'چراغ رومیزی چوبی')).toBe(true);
  });

  it('shows transaction type labels correctly', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const stockOutService = TestBed.inject(StockOutService);
    const page = fixture.componentInstance as unknown as {
      typeLabel: (type: string) => string;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'IN-001', notes: 'In' });
    stockOutService.record({ productId: 'product-002', quantity: 3, reference: 'OUT-001', notes: 'Out' });

    expect(page.typeLabel('stock-in')).toBe('Stock In');
    expect(page.typeLabel('stock-out')).toBe('Stock Out');
  });

  it('filters by transaction type', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const stockOutService = TestBed.inject(StockOutService);
    const page = fixture.componentInstance as unknown as {
      setTypeFilter: (type: string) => void;
      filteredTransactions: () => Array<{ type: string }>;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'IN-001', notes: 'In' });
    stockOutService.record({ productId: 'product-002', quantity: 3, reference: 'OUT-001', notes: 'Out' });

    expect(page.filteredTransactions().length).toBe(2);

    page.setTypeFilter('stock-in');
    expect(page.filteredTransactions().length).toBe(1);
    expect(page.filteredTransactions()[0].type).toBe('stock-in');

    page.setTypeFilter('stock-out');
    expect(page.filteredTransactions().length).toBe(1);
    expect(page.filteredTransactions()[0].type).toBe('stock-out');

    page.setTypeFilter('all');
    expect(page.filteredTransactions().length).toBe(2);
  });

  it('filters by status', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      setStatusFilter: (status: string) => void;
      filteredTransactions: () => Array<{ status: string }>;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'IN-001', notes: 'Draft' });
    const t2 = stockInService.record({ productId: 'product-002', quantity: 3, unitCost: 1000, reference: 'IN-002', notes: 'Pending' })!;
    stockInService.submitForApproval(t2.id);

    expect(page.filteredTransactions().length).toBe(2);

    page.setStatusFilter('draft');
    expect(page.filteredTransactions().length).toBe(1);
    expect(page.filteredTransactions()[0].status).toBe('draft');

    page.setStatusFilter('pending');
    expect(page.filteredTransactions().length).toBe(1);
    expect(page.filteredTransactions()[0].status).toBe('pending');

    page.setStatusFilter('all');
    expect(page.filteredTransactions().length).toBe(2);
  });

  it('filters by product', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      setProductFilter: (id: string) => void;
      filteredTransactions: () => Array<{ product: string }>;
      productOptions: () => Array<{ id: string; name: string }>;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'IN-001', notes: 'In 1' });
    stockInService.record({ productId: 'product-002', quantity: 3, unitCost: 1000, reference: 'IN-002', notes: 'In 2' });

    expect(page.filteredTransactions().length).toBe(2);

    page.setProductFilter('product-001');
    expect(page.filteredTransactions().length).toBe(1);
    expect(page.filteredTransactions()[0].product).toBe('هدفون بی‌سیم نوا');

    page.setProductFilter('');
    expect(page.filteredTransactions().length).toBe(2);
  });

  it('searches by product name, SKU and reference', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      setSearch: (term: string) => void;
      filteredTransactions: () => Array<{ product: string; reference: string | null }>;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'NAVA-REF', notes: 'In 1' });
    stockInService.record({ productId: 'product-002', quantity: 3, unitCost: 1000, reference: 'OTHER-REF', notes: 'In 2' });

    expect(page.filteredTransactions().length).toBe(2);

    page.setSearch('NAVA');
    expect(page.filteredTransactions().length).toBe(1);
    expect(page.filteredTransactions()[0].reference).toBe('NAVA-REF');

    page.setSearch('NAVA-REF');
    expect(page.filteredTransactions().length).toBe(1);

    page.setSearch('');
    expect(page.filteredTransactions().length).toBe(2);
  });

  it('filters by date range', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      setDateFrom: (value: string) => void;
      setDateTo: (value: string) => void;
      filteredTransactions: () => Array<{ createdAt: string }>;
    };

    const now = new Date().toISOString();
    const past = new Date(Date.now() - 86400000 * 30).toISOString();
    const future = new Date(Date.now() + 86400000 * 30).toISOString();

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'IN-001', notes: 'In' });
    const t = stockInService.stockInTransactions()[0];

    // Override createdAt to test date filtering
    stockInService['transactions'].update(list => list.map(tx => tx.id === t.id ? { ...tx, createdAt: now } : tx));

    page.setDateFrom(now.slice(0, 10));
    expect(page.filteredTransactions().length).toBe(1);

    page.setDateFrom(future.slice(0, 10));
    expect(page.filteredTransactions().length).toBe(0);

    page.setDateFrom('');
    page.setDateTo(past.slice(0, 10));
    expect(page.filteredTransactions().length).toBe(0);

    page.setDateTo('');
    expect(page.filteredTransactions().length).toBe(1);
  });

  it('sorts transactions by date descending', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      allTransactions: () => Array<{ createdAt: string }>;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'IN-001', notes: 'First' });
    stockInService.record({ productId: 'product-002', quantity: 3, unitCost: 1000, reference: 'IN-002', notes: 'Second' });

    const all = page.allTransactions();
    expect(new Date(all[0].createdAt).getTime()).toBeGreaterThanOrEqual(new Date(all[1].createdAt).getTime());
  });

  it('shows approved transactions with approved status badge', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      statusLabel: (status: string) => string;
      statusBadgeClass: (status: string) => string;
      isApproved: (status: string) => boolean;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'IN-001', notes: 'Draft' });
    const t = stockInService.stockInTransactions()[0];
    stockInService.approve(t.id);

    const approved = stockInService.stockInTransactions()[0];
    expect(approved.status).toBe('approved');
    expect(page.isApproved('approved')).toBe(true);
    expect(page.isApproved('draft')).toBe(false);
    expect(page.statusBadgeClass('approved')).toBe('status-approved');
    expect(page.statusLabel('approved')).toBe('Approved');
  });

  it('paginates transactions', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      paginatedTransactions: () => Array<{ id: string }>;
      totalPages: () => number;
      goToPage: (p: number) => void;
      page: () => number;
      setTypeFilter: (type: string) => void;
    };

    for (let i = 0; i < 20; i++) {
      stockInService.record({ productId: 'product-001', quantity: i + 1, unitCost: 1000, reference: `IN-${i}`, notes: `Item ${i}` });
    }

    expect(page.totalPages()).toBeGreaterThan(1);
    expect(page.paginatedTransactions().length).toBe(15);

    page.goToPage(2);
    expect(page.page()).toBe(2);
    expect(page.paginatedTransactions().length).toBe(5);
  });

  it('clears all filters', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      setTypeFilter: (type: string) => void;
      setStatusFilter: (status: string) => void;
      setProductFilter: (id: string) => void;
      setSearch: (term: string) => void;
      clearFilters: () => void;
      filteredTransactions: () => Array<unknown>;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'IN-001', notes: 'In' });

    page.setTypeFilter('stock-in');
    page.setStatusFilter('draft');
    page.setProductFilter('product-001');
    page.setSearch('IN-001');

    page.clearFilters();

    expect(page.filteredTransactions().length).toBe(1);
  });

  it('exposes summary counts', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const stockOutService = TestBed.inject(StockOutService);
    const page = fixture.componentInstance as unknown as {
      allTransactions: () => Array<unknown>;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'IN-001', notes: 'In' });
    stockOutService.record({ productId: 'product-002', quantity: 3, reference: 'OUT-001', notes: 'Out' });

    expect(page.allTransactions().length).toBe(2);
  });

  it('shows Stock In transaction immediately after creation', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      allTransactions: () => Array<{ type: string; reference: string | null; status: string }>;
    };

    stockInService.record({ productId: 'product-001', quantity: 10, unitCost: 1000, reference: 'IN-VISIBLE', notes: 'Visibility test' });

    const all = page.allTransactions();
    expect(all.length).toBe(1);
    expect(all[0].type).toBe('stock-in');
    expect(all[0].reference).toBe('IN-VISIBLE');
    expect(all[0].status).toBe('draft');
  });

  it('shows Stock Out transaction immediately after creation', async () => {
    const fixture = await createPage();
    const stockOutService = TestBed.inject(StockOutService);
    const page = fixture.componentInstance as unknown as {
      allTransactions: () => Array<{ type: string; reference: string | null; status: string }>;
    };

    stockOutService.record({ productId: 'product-001', quantity: 5, reference: 'OUT-VISIBLE', notes: 'Visibility test' });

    const all = page.allTransactions();
    expect(all.length).toBe(1);
    expect(all[0].type).toBe('stock-out');
    expect(all[0].reference).toBe('OUT-VISIBLE');
    expect(all[0].status).toBe('draft');
  });

  it('shows transactions across all statuses: draft, pending, rejected, approved', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      allTransactions: () => Array<{ status: string }>;
    };

    const t1 = stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'T1', notes: 'Draft' });
    const t2 = stockInService.record({ productId: 'product-002', quantity: 3, unitCost: 1000, reference: 'T2', notes: 'Pending' })!;
    stockInService.submitForApproval(t2.id);
    const t3 = stockInService.record({ productId: 'product-003', quantity: 2, unitCost: 1000, reference: 'T3', notes: 'Rejected' })!;
    stockInService.reject(t3.id);
    const t4 = stockInService.record({ productId: 'product-004', quantity: 1, unitCost: 1000, reference: 'T4', notes: 'Approved' })!;
    stockInService.approve(t4.id);

    const all = page.allTransactions();
    expect(all.length).toBe(4);
    expect(all.some(t => t.status === 'draft')).toBe(true);
    expect(all.some(t => t.status === 'pending')).toBe(true);
    expect(all.some(t => t.status === 'rejected')).toBe(true);
    expect(all.some(t => t.status === 'approved')).toBe(true);
  });

  it('reflects transaction edit in Stock History immediately', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      allTransactions: () => Array<{ id: string; quantity: number; reference: string | null }>;
    };

    const created = stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'ORIGINAL', notes: 'Edit test' });
    const id = created!.id;

    stockInService.edit(id, { productId: 'product-001', quantity: 20, unitCost: 2000, reference: 'UPDATED', notes: 'Edited' });

    const all = page.allTransactions();
    const updated = all.find(t => t.id === id);
    expect(updated).toBeDefined();
    expect(updated!.quantity).toBe(20);
    expect(updated!.reference).toBe('UPDATED');
  });

  it('reflects status change in Stock History immediately', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      allTransactions: () => Array<{ id: string; status: string }>;
      setStatusFilter: (status: string) => void;
      filteredTransactions: () => Array<{ id: string }>;
    };

    const created = stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'STATUS', notes: 'Status change test' });
    const id = created!.id;

    // Initially draft
    expect(page.allTransactions()[0].status).toBe('draft');

    // Move to pending
    stockInService.submitForApproval(id);
    expect(page.allTransactions()[0].status).toBe('pending');

    // Move to approved
    stockInService.approve(id);
    expect(page.allTransactions()[0].status).toBe('approved');

    // Status filter reflects the change
    page.setStatusFilter('approved');
    expect(page.filteredTransactions().length).toBe(1);
    expect(page.filteredTransactions()[0].id).toBe(id);
  });

  it('reflects Stock Out transaction status change in Stock History', async () => {
    const fixture = await createPage();
    const stockOutService = TestBed.inject(StockOutService);
    const page = fixture.componentInstance as unknown as {
      allTransactions: () => Array<{ id: string; type: string; status: string }>;
    };

    const created = stockOutService.record({ productId: 'product-001', quantity: 5, reference: 'SO-STATUS', notes: 'Stock Out status change' });
    const id = created!.id;

    expect(page.allTransactions()[0].type).toBe('stock-out');
    expect(page.allTransactions()[0].status).toBe('draft');

    stockOutService.approve(id);

    const all = page.allTransactions();
    expect(all[0].status).toBe('approved');
    expect(all[0].type).toBe('stock-out');
  });

  it('shows product filter options populated from transactions', async () => {
    const fixture = await createPage();
    const stockInService = TestBed.inject(StockInService);
    const page = fixture.componentInstance as unknown as {
      productOptions: () => Array<{ id: string; name: string }>;
    };

    stockInService.record({ productId: 'product-001', quantity: 5, unitCost: 1000, reference: 'OPT-1', notes: 'Options test' });
    stockInService.record({ productId: 'product-002', quantity: 3, unitCost: 1000, reference: 'OPT-2', notes: 'Options test' });

    const options = page.productOptions();
    expect(options.some(p => p.id === 'product-001')).toBe(true);
    expect(options.some(p => p.id === 'product-002')).toBe(true);
  });
});
