import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BrandListPage } from './brand-list-page';
import { BrandsService } from './brands.service';
import { ProductsService } from '../products/products.service';
import type { BrandDraft } from '../products/product.models';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [BrandListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(BrandListPage);
  fixture.detectChanges();
  return fixture;
};

describe('BrandListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('populates brand rows from BrandsService', async () => {
    const fixture = await createPage();
    const brandsService = TestBed.inject(BrandsService);
    const page = fixture.componentInstance as unknown as {
      brands: () => { id: string; name: Record<string, string> }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const brandRows = compiled.querySelectorAll('tbody tr');
    expect(brandRows.length).toBeGreaterThan(0);

    brandsService.brands().forEach(brand => {
      expect(page.brands()).toHaveLength(brandsService.brands().length);
    });
  });

  it('displays brand names in the current language', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      brands: () => { id: string; name: Record<string, string> }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const nameCells = compiled.querySelectorAll('td strong');
    expect(nameCells.length).toBeGreaterThan(0);

    nameCells.forEach(cell => {
      const text = cell.textContent?.trim();
      expect(text).not.toBe('');
    });

    const navaRow = compiled.querySelector('td strong');
    expect(navaRow?.textContent?.trim()).toBe('Nava');
  });

  it('displays product count for each brand', async () => {
    const fixture = await createPage();
    const productsService = TestBed.inject(ProductsService);
    const page = fixture.componentInstance as unknown as {
      productCount: (id: string) => number;
    };

    const navaProducts = productsService.products().filter(p => p.brandId === 'nava').length;
    expect(page.productCount('nava')).toBe(navaProducts);
  });

  it('displays active/inactive status for each brand', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    const statusCells = compiled.querySelectorAll('.status-pill');
    expect(statusCells.length).toBeGreaterThan(0);
  });

  it('filters brands by search term across localized names and description', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      searchTerm: { set: (value: string) => void };
      updateSearch: (event: Event) => void;
      filteredBrands: () => { id: string }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    searchInput.value = 'Nava';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const filtered = page.filteredBrands();
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.some(c => c.id === 'nava')).toBe(true);
  });

  it('filters brands by active/inactive status', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      statusFilter: { set: (value: string) => void };
      updateStatusFilter: (event: Event) => void;
      filteredBrands: () => { id: string; isActive: boolean }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const statusSelect = compiled.querySelector('select') as HTMLSelectElement;
    statusSelect.value = 'inactive';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const filtered = page.filteredBrands();
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every(b => !b.isActive)).toBe(true);
    expect(filtered.some(b => b.id === 'other')).toBe(true);
  });

  it('reacts to brand changes from BrandsService without recreating the component', async () => {
    const fixture = await createPage();
    const brandsService = TestBed.inject(BrandsService);
    const page = fixture.componentInstance as unknown as {
      brands: () => { id: string; name: Record<string, string> }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const initialCount = brandsService.brands().length;
    expect(page.brands()).toHaveLength(initialCount);

    const draft: BrandDraft = { name: { en: 'React Brand', fa: 'برند ری‌اکت', de: 'React-Marke', ar: 'علامة React التجارية' }, isActive: true };
    const created = brandsService.create(draft);
    fixture.detectChanges();

    expect(page.brands()).toHaveLength(initialCount + 1);
    expect(page.brands().find(c => c.id === created.id)?.name['en']).toBe('React Brand');

    const nameTexts = Array.from(compiled.querySelectorAll('td strong')).map(el => el.textContent?.trim());
    expect(nameTexts).toContain('React Brand');

    brandsService.update(created.id, { name: { en: 'Updated React Brand', fa: 'برند بروزرسانی', de: 'Aktualisiert', ar: 'علامة React التجارية المحدثة' }, isActive: true });
    fixture.detectChanges();

    expect(page.brands().find(c => c.id === created.id)?.name['en']).toBe('Updated React Brand');
    const updatedTexts = Array.from(compiled.querySelectorAll('td strong')).map(el => el.textContent?.trim());
    expect(updatedTexts).toContain('Updated React Brand');
    expect(updatedTexts).not.toContain('React Brand');

    brandsService.delete(created.id);
    fixture.detectChanges();

    expect(page.brands()).toHaveLength(initialCount);
    expect(page.brands().find(c => c.id === created.id)).toBeUndefined();
  });

  it('uses BrandsService as single source of truth', async () => {
    const fixture = await createPage();
    const brandsService = TestBed.inject(BrandsService);
    const page = fixture.componentInstance as unknown as {
      brands: () => { id: string; name: Record<string, string> }[];
    };

    expect(page.brands).toBe(brandsService.brands);
  });

  it('opens brand details dialog when clicking View Details button', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      viewBrand: (brand: { id: string; name: Record<string, string> }) => void;
      selectedBrand: () => { id: string; name: Record<string, string> } | null;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const viewButtons = compiled.querySelectorAll('button[title="View details"]');
    expect(viewButtons.length).toBeGreaterThan(0);

    const nava = page.selectedBrand() ? null : { id: 'nava', name: { en: 'Nava', fa: 'ناوا', de: 'Nava' } };
    if (nava) {
      page.viewBrand(nava);
      fixture.detectChanges();

      expect(page.selectedBrand()?.id).toBe('nava');
      const dialog = compiled.querySelector('[role="dialog"]');
      expect(dialog).toBeTruthy();
      expect(dialog?.textContent).toContain('Nava');
      expect(dialog?.textContent).toContain('Brand name');
      expect(dialog?.textContent).toContain('Products using this brand');
    }
  });

  it('closes brand details dialog when clicking backdrop', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      viewBrand: (brand: { id: string; name: Record<string, string> }) => void;
      closeDetails: () => void;
      selectedBrand: () => { id: string; name: Record<string, string> } | null;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    page.viewBrand({ id: 'nava', name: { en: 'Nava', fa: 'ناوا', de: 'Nava' } });
    fixture.detectChanges();

    expect(page.selectedBrand()).toBeDefined();
    expect(compiled.querySelector('[role="dialog"]')).toBeTruthy();

    page.closeDetails();
    fixture.detectChanges();

    expect(page.selectedBrand()).toBeNull();
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();
  });

  it('displays localized brand names in details dialog', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      viewBrand: (brand: { id: string; name: Record<string, string> }) => void;
      selectedBrand: () => { id: string; name: Record<string, string> } | null;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    page.viewBrand({ id: 'nava', name: { en: 'Nava', fa: 'ناوا', de: 'Nava' } });
    fixture.detectChanges();

    const dialog = compiled.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain('Nava');
    expect(dialog?.textContent).toContain('ناوا');
  });
});
