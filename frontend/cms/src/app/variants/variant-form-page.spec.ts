import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { VariantFormPage } from './variant-form-page';
import { VariantListPage } from './variant-list-page';
import { VariantsService } from './variants.service';
import { ProductsService } from '../products/products.service';

type FormPageExtras = {
  form: VariantFormPage['form'];
  submitted: () => boolean;
  attributeValues: () => Record<string, string | string[]>;
  saveVariant: () => void;
};

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [VariantFormPage, ReactiveFormsModule],
    providers: [provideRouter([{ path: 'products/variants', component: VariantListPage }])]
  }).compileComponents();
  const fixture = TestBed.createComponent(VariantFormPage);
  fixture.detectChanges();
  return fixture;
};

describe('VariantFormPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('creates the form with default values', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as FormPageExtras;

    expect(page.form.controls.productId.value).toBe('');
    expect(page.form.controls.sku.value).toBe('');
    expect(page.form.controls.regularPrice.value).toBeNull();
    expect(page.form.controls.isActive.value).toBe(true);
  });

  it('validates SKU is required', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as FormPageExtras;

    page.form.markAllAsTouched();

    expect(page.form.controls.sku.errors?.['required']).toBeDefined();
    expect(page.form.valid).toBe(false);
  });

  it('validates regular price is required', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as FormPageExtras;

    page.form.controls.sku.setValue('PRICE-001');
    page.form.markAllAsTouched();

    expect(page.form.controls.regularPrice.errors?.['required']).toBeDefined();
    expect(page.form.valid).toBe(false);
  });

  it('creates a variant when the form is valid', async () => {
    const fixture = await createPage();
    const variantsService = TestBed.inject(VariantsService);
    const initialCount = variantsService.variants().length;

    const page = fixture.componentInstance as unknown as FormPageExtras;

    page.form.controls.productId.setValue('product-001');
    page.form.controls.sku.setValue('NEW-VAR-1');
    page.form.controls.regularPrice.setValue(1500);
    page.form.controls.stockQuantity.setValue(10);
    (fixture.componentInstance as VariantFormPage).attributeValues.set({ color: 'Green', size: 'XS' });

    page.saveVariant();
    fixture.detectChanges();

    expect(variantsService.variants()).toHaveLength(initialCount + 1);
    const created = variantsService.variants().find(v => v.sku === 'NEW-VAR-1');
    expect(created).toBeDefined();
    expect(created?.attributes).toEqual({ color: 'Green', size: 'XS' });
  });

  it('prevents creating a variant with a duplicate SKU for the same product', async () => {
    const fixture = await createPage();
    const variantsService = TestBed.inject(VariantsService);
    variantsService.create({
      productId: 'product-001',
      sku: 'DUP-SKU',
      attributes: { color: 'Blue' },
      regularPrice: 1000,
      salePrice: null,
      purchasePrice: null,
      inventory: { quantity: 5, minimumQuantity: 1, warehouseId: 'tehran', status: 'in-stock' },
      isActive: true
    });

    const page = fixture.componentInstance as unknown as FormPageExtras;

    page.form.controls.productId.setValue('product-001');
    page.form.controls.sku.setValue('dup-sku');
    page.form.controls.regularPrice.setValue(1500);
    page.form.markAllAsTouched();

    page.saveVariant();
    fixture.detectChanges();

    expect(page.form.controls.sku.errors?.['skuTaken']).toBeDefined();
    expect(variantsService.variants().filter(v => v.productId === 'product-001' && v.sku === 'DUP-SKU')).toHaveLength(1);
  });

  it('prevents creating a variant with a duplicate attribute combination for the same product', async () => {
    const fixture = await createPage();
    const variantsService = TestBed.inject(VariantsService);
    variantsService.create({
      productId: 'product-001',
      sku: 'COMBO-1',
      attributes: { color: 'Blue', size: 'XL' },
      regularPrice: 1000,
      salePrice: null,
      purchasePrice: null,
      inventory: { quantity: 5, minimumQuantity: 1, warehouseId: 'tehran', status: 'in-stock' },
      isActive: true
    });

    const page = fixture.componentInstance as unknown as FormPageExtras;

    page.form.controls.productId.setValue('product-001');
    page.form.controls.sku.setValue('COMBO-2');
    page.form.controls.regularPrice.setValue(1500);
    (fixture.componentInstance as VariantFormPage).attributeValues.set({ color: 'Blue', size: 'XL' });
    page.form.markAllAsTouched();

    page.saveVariant();
    fixture.detectChanges();

    expect(page.form.controls.sku.errors?.['combinationTaken']).toBeDefined();
    expect(variantsService.variants().filter(v => v.productId === 'product-001' && v.sku === 'COMBO-1')).toHaveLength(1);
  });

  it('exposes products from ProductsService', async () => {
    const fixture = await createPage();
    const productsService = TestBed.inject(ProductsService);
    const page = fixture.componentInstance as unknown as { products: () => { id: string }[] };

    expect(page.products()).toHaveLength(productsService.products().length);
  });

  it('exposes active attributes from AttributesService', async () => {
    const fixture = await createPage();
    const page = fixture.componentInstance as unknown as { activeAttributes: () => { id: string }[] };

    expect(page.activeAttributes().length).toBeGreaterThan(0);
  });
});
