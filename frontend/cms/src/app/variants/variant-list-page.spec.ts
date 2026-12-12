import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { VariantListPage } from './variant-list-page';
import { VariantsService } from './variants.service';
import { ProductsService } from '../products/products.service';
import type { VariantDraft, Variant } from '../products/product.models';

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [VariantListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(VariantListPage);
  fixture.detectChanges();
  return fixture;
};

describe('VariantListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('populates variant rows from VariantsService', async () => {
    const fixture = await createPage();
    const variantsService = TestBed.inject(VariantsService);
    const page = fixture.componentInstance as unknown as {
      variants: () => { id: string; sku: string }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const variantRows = compiled.querySelectorAll('tbody tr');
    expect(variantRows.length).toBeGreaterThan(0);

    variantsService.variants().forEach(() => {
      expect(page.variants()).toHaveLength(variantsService.variants().length);
    });
  });

  it('displays variant SKUs', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    const skuCells = compiled.querySelectorAll('.variant-sku-cell');
    expect(skuCells.length).toBeGreaterThan(0);

    skuCells.forEach(cell => {
      const text = cell.textContent?.trim();
      expect(text).not.toBe('');
    });
  });

  it('displays product names for each variant', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    const productCells = compiled.querySelectorAll('.variant-product-cell');
    expect(productCells.length).toBeGreaterThan(0);
  });

  it('displays attribute combinations for each variant', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    const attributeCells = compiled.querySelectorAll('.variant-attributes-cell');
    expect(attributeCells.length).toBeGreaterThan(0);
  });

  it('filters variants by search term across SKU and attributes', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as {
      updateSearch: (event: Event) => void;
      filteredVariants: () => { id: string }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const variantsService = TestBed.inject(VariantsService);
    const firstSku = variantsService.variants()[0].sku;
    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    searchInput.value = firstSku.slice(0, 4);
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const filtered = page.filteredVariants();
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.some(v => v.id === variantsService.variants()[0].id)).toBe(true);
  });

  it('reacts to variant changes from VariantsService without recreating the component', async () => {
    const fixture = await createPage();
    const variantsService = TestBed.inject(VariantsService);
    const page = fixture.componentInstance as unknown as {
      variants: () => { id: string; sku: string }[];
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const initialCount = variantsService.variants().length;
    expect(page.variants()).toHaveLength(initialCount);

    const draft: VariantDraft = {
      productId: 'product-001',
      sku: 'REACT-001',
      attributes: { color: 'Red', size: 'S' },
      regularPrice: 1000,
      salePrice: null,
      purchasePrice: null,
      inventory: { quantity: 5, minimumQuantity: 1, warehouseId: 'tehran', status: 'in-stock' },
      isActive: true
    };
    const created = variantsService.create(draft)!;
    fixture.detectChanges();

    expect(page.variants()).toHaveLength(initialCount + 1);
    expect(page.variants().find(v => v.id === created.id)?.sku).toBe('REACT-001');

    const skuTexts = Array.from(compiled.querySelectorAll('.variant-sku-cell')).map(el => el.textContent?.trim());
    expect(skuTexts).toContain('REACT-001');

    variantsService.update(created.id, { productId: 'product-001', sku: 'REACT-UPDATED', attributes: { color: 'Blue', size: 'S' }, regularPrice: 2000, salePrice: null, purchasePrice: null, inventory: { quantity: 5, minimumQuantity: 1, warehouseId: 'tehran', status: 'in-stock' }, isActive: true });
    fixture.detectChanges();

    expect(page.variants().find(v => v.id === created.id)?.sku).toBe('REACT-UPDATED');
    const updatedTexts = Array.from(compiled.querySelectorAll('.variant-sku-cell')).map(el => el.textContent?.trim());
    expect(updatedTexts).toContain('REACT-UPDATED');
    expect(updatedTexts).not.toContain('REACT-001');

    variantsService.delete(created.id);
    fixture.detectChanges();

    expect(page.variants()).toHaveLength(initialCount);
    expect(page.variants().find(v => v.id === created.id)).toBeUndefined();
  });

  it('uses VariantsService as single source of truth', async () => {
    const fixture = await createPage();
    const variantsService = TestBed.inject(VariantsService);
    const page = fixture.componentInstance as unknown as {
      variants: () => { id: string; sku: string }[];
    };

    expect(page.variants).toBe(variantsService.variants);
  });

  it('opens variant details dialog when clicking View Details button', async () => {
    const fixture = await createPage();
    const variantsService = TestBed.inject(VariantsService);
    const page = fixture.componentInstance as unknown as {
      viewVariant: (variant: { id: string; sku: string; productId: string; attributes: Record<string, string | string[]> }) => void;
      selectedVariant: () => { id: string; sku: string; productId: string; attributes: Record<string, string | string[]> } | null;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const viewButtons = compiled.querySelectorAll('button[title="View details"]');
    expect(viewButtons.length).toBeGreaterThan(0);

    const firstVariant = variantsService.variants()[0];
    expect(firstVariant).toBeDefined();
    page.viewVariant(firstVariant);
    fixture.detectChanges();

    expect(page.selectedVariant()?.id).toBe(firstVariant.id);
    const dialog = compiled.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();
    expect(dialog?.textContent).toContain(firstVariant.sku);
  });

  it('closes variant details dialog when clicking backdrop', async () => {
    const fixture = await createPage();
    const variantsService = TestBed.inject(VariantsService);
    const page = fixture.componentInstance as unknown as {
      viewVariant: (variant: Variant) => void;
      closeDetails: () => void;
      selectedVariant: () => Variant | null;
    };
    const compiled = fixture.nativeElement as HTMLElement;

    const firstVariant = variantsService.variants()[0];
    expect(firstVariant).toBeDefined();
    page.viewVariant(firstVariant);
    fixture.detectChanges();

    expect(page.selectedVariant()).toBeDefined();
    expect(compiled.querySelector('[role="dialog"]')).toBeTruthy();

    page.closeDetails();
    fixture.detectChanges();

    expect(page.selectedVariant()).toBeNull();
    expect(compiled.querySelector('[role="dialog"]')).toBeNull();
  });
});
