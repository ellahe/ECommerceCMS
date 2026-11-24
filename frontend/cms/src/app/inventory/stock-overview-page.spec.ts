import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { StockOverviewPage } from './stock-overview-page';
import { ProductsService } from '../products/products.service';
import { CategoriesService } from '../categories/categories.service';
import type { CategoryDraft } from '../products/product.models';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [StockOverviewPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(StockOverviewPage);
  fixture.detectChanges();
  return fixture;
};

describe('StockOverviewPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('derives product and stock summary values from the shared ProductsService', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      totalProducts: () => number;
      totalStockQuantity: () => number;
      lowStockCount: () => number;
      outOfStockCount: () => number;
    };

    expect(page.totalProducts()).toBe(8);
    expect(page.totalStockQuantity()).toBe(111);
    expect(page.lowStockCount()).toBe(1);
    expect(page.outOfStockCount()).toBe(1);
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('.summary-card')).toHaveLength(4);
  });

  it('searches by product name or SKU and applies category and stock-status filters', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      filteredRows: () => Array<{ product: { sku: string } }>;
      updateSearch: (event: Event) => void;
      updateCategory: (event: Event) => void;
      updateStatus: (event: Event) => void;
    };

    expect(page.filteredRows()).toHaveLength(6);
    page.updateSearch({ target: { value: 'nava-1001' } } as unknown as Event);
    expect(page.filteredRows().map(row => row.product.sku)).toEqual(['NAVA-1001']);

    page.updateSearch({ target: { value: '' } } as unknown as Event);
    page.updateCategory({ target: { value: 'fashion' } } as unknown as Event);
    page.updateStatus({ target: { value: 'low-stock' } } as unknown as Event);
    expect(page.filteredRows().map(row => row.product.sku)).toEqual(['DORSA-0312']);
  });

  it('derives stock status from available quantity and minimum stock level', async () => {
    const fixture = await createPage();
    const products = TestBed.inject(ProductsService);
    const page = fixture.componentInstance as unknown as {
      stockStatus: (product: NonNullable<ReturnType<ProductsService['getById']>>) => string;
    };

    const lowStockProduct = products.getById('product-003');
    const outOfStockProduct = products.getById('product-004');
    const availableProduct = products.getById('product-001');
    expect(page.stockStatus(lowStockProduct!)).toBe('low-stock');
    expect(page.stockStatus(outOfStockProduct!)).toBe('out-of-stock');
    expect(page.stockStatus(availableProduct!)).toBe('in-stock');
  });

  it('renders a Minimum stock column header and the minimum quantity for each product row', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      filteredRows: () => Array<{ product: { inventory: { minimumQuantity: number | null } | null } }>;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('thead')?.textContent).toContain('Minimum stock');

    const rows = compiled.querySelectorAll('tbody tr');
    expect(rows.length).toBe(page.filteredRows().length);

    rows.forEach((row, index) => {
      const expectedMin = page.filteredRows()[index].product.inventory?.minimumQuantity ?? null;
      const stockCells = row.querySelectorAll('.stock-value');
      const minimumStockCell = stockCells[1];
      const expectedText = expectedMin === null ? '—' : new Intl.NumberFormat('en-US').format(expectedMin);
      expect(minimumStockCell?.textContent?.trim()).toBe(expectedText);
    });
  });

  it('reacts to category changes from CategoriesService', async () => {
    const fixture = await createPage();
    const categoriesService = TestBed.inject(CategoriesService);
    const page = fixture.componentInstance as unknown as {
      categories: () => { id: string; name: Record<string, string> }[];
      categoryName: (id: string) => string;
    };

    const initialCount = categoriesService.categories().length;
    expect(page.categories()).toHaveLength(initialCount);

    const draft: CategoryDraft = { name: { en: 'Test Category', fa: 'دسته‌بندی تست', de: 'Testkategorie', ar: 'تصنيف تجريبي' } };
    const created = categoriesService.create(draft);
    fixture.detectChanges();

    expect(page.categories()).toHaveLength(initialCount + 1);
    expect(page.categoryName(created.id)).toBe('Test Category');

    categoriesService.update(created.id, { name: { en: 'Updated Category', fa: 'دسته‌بندی به‌روزرسانی', de: 'Aktualisiert', ar: 'تصنيف محدث' } });
    fixture.detectChanges();

    expect(page.categoryName(created.id)).toBe('Updated Category');

    categoriesService.delete(created.id);
    fixture.detectChanges();

    expect(page.categories()).toHaveLength(initialCount);
    expect(page.categoryName(created.id)).toBe('—');
  });
});
