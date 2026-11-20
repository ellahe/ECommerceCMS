import { TestBed } from '@angular/core/testing';
import type { ProductInventory, Variant, VariantDraft } from '../products/product.models';
import { VariantsService } from './variants.service';

const createDraft = (overrides: Partial<VariantDraft> = {}): VariantDraft => ({
  productId: 'product-001',
  sku: 'TEST-001',
  attributes: { color: 'Green', size: 'XS' },
  regularPrice: 1000,
  salePrice: null,
  purchasePrice: null,
  inventory: { quantity: 10, minimumQuantity: 2, warehouseId: 'tehran', status: 'in-stock' } as ProductInventory,
  isActive: true,
  ...overrides
});

describe('VariantsService', () => {
  let variants: VariantsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    variants = TestBed.inject(VariantsService);
  });

  it('creates, updates, and deletes variants in the shared signal store', () => {
    const created = variants.create(createDraft())!;
    expect(variants.getById(created.id)?.sku).toBe('TEST-001');
    expect(created.isActive).toBe(true);

    variants.update(created.id, createDraft({ sku: 'TEST-002', regularPrice: 2000 }));
    expect(variants.getById(created.id)?.sku).toBe('TEST-002');
    expect(variants.getById(created.id)?.regularPrice).toBe(2000);

    expect(variants.delete(created.id)).toBe(true);
    expect(variants.getById(created.id)).toBeUndefined();
  });

  it('returns variants for a specific product', () => {
    const p1 = variants.create(createDraft({ productId: 'product-001', sku: 'P1-1' }))!;
    const p2 = variants.create(createDraft({ productId: 'product-003', sku: 'P2-1' }))!;
    variants.create(createDraft({ productId: 'product-001', sku: 'P1-2', attributes: { color: 'Red', size: 'S' } }));

    const product1Variants = variants.variantsForProduct('product-001');
    expect(product1Variants.map(v => v.sku)).toContain('P1-1');
    expect(product1Variants.map(v => v.sku)).toContain('P1-2');
    expect(product1Variants.map(v => v.sku)).not.toContain('P2-1');

    const product2Variants = variants.variantsForProduct('product-003');
    expect(product2Variants.map(v => v.sku)).toContain('P2-1');
    expect(product2Variants).toHaveLength(1);
  });

  it('prevents duplicate SKU within the same product', () => {
    const created = variants.create(createDraft({ sku: 'DUP-SKU' }));
    expect(created).toBeDefined();

    const duplicate = variants.create(createDraft({ sku: 'dup-sku' }));
    expect(duplicate).toBeUndefined();

    const otherProduct = variants.create(createDraft({ productId: 'product-002', sku: 'DUP-SKU' }));
    expect(otherProduct).toBeDefined();

    const conflicting = variants.create(createDraft({ productId: 'product-001', sku: 'OTHER-SKU', attributes: { color: 'Green', size: 'XS' } }));
    expect(conflicting).toBeUndefined();

    const updatedSame = variants.update(created!.id, createDraft({ sku: 'DUP-SKU' }));
    expect(updatedSame?.sku).toBe('DUP-SKU');
  });

  it('prevents duplicate attribute combination within the same product', () => {
    const created = variants.create(createDraft({ attributes: { color: 'Blue', size: 'XL' } }));
    expect(created).toBeDefined();

    const duplicate = variants.create(createDraft({ sku: 'OTHER-SKU', attributes: { color: 'Blue', size: 'XL' } }));
    expect(duplicate).toBeUndefined();

    const differentCombination = variants.create(createDraft({ sku: 'OTHER-SKU-2', attributes: { color: 'Red', size: 'S' } }));
    expect(differentCombination).toBeDefined();

    const differentProduct = variants.create(createDraft({ productId: 'product-002', sku: 'OTHER-SKU', attributes: { color: 'Blue', size: 'XL' } }));
    expect(differentProduct).toBeDefined();
  });

  it('returns false when deleting a non-existent variant', () => {
    expect(variants.delete('non-existent-id')).toBe(false);
  });

  it('exposes variants as a read-only signal that reacts to changes', () => {
    const initial = variants.variants().length;
    const created = variants.create(createDraft())!;
    expect(variants.variants()).toHaveLength(initial + 1);

    variants.delete(created.id);
    expect(variants.variants()).toHaveLength(initial);
  });

  it('filters active variants', () => {
    const created = variants.create(createDraft({ isActive: false }))!;
    const active = variants.activeVariants();
    expect(active.every(v => v.isActive)).toBe(true);
    expect(active.some(v => v.id === created.id)).toBe(false);

    const inactive = variants.inactiveVariants();
    expect(inactive.every(v => !v.isActive)).toBe(true);
    expect(inactive.some(v => v.id === created.id)).toBe(true);
  });

  it('filters variants by product for active/inactive', () => {
    const p1 = variants.create(createDraft({ productId: 'product-001', isActive: true }))!;
    const p2 = variants.create(createDraft({ productId: 'product-002', isActive: true }))!;

    const activeP1 = variants.activeVariants('product-001');
    expect(activeP1.map(v => v.id)).toContain(p1.id);
    expect(activeP1.map(v => v.id)).not.toContain(p2.id);
  });

  it('toggles variant active status', () => {
    const created = variants.create(createDraft())!;
    const updated = variants.setActive(created.id, false);
    expect(updated?.isActive).toBe(false);
    expect(variants.getById(created.id)?.isActive).toBe(false);

    variants.setActive(created.id, true);
    expect(variants.getById(created.id)?.isActive).toBe(true);
  });

  it('returns undefined when toggling non-existent variant', () => {
    expect(variants.setActive('non-existent-id', false)).toBeUndefined();
  });

  it('returns false when creating a variant for a non-existent product', () => {
    const created = variants.create(createDraft({ productId: 'non-existent-product' }));
    expect(created).toBeUndefined();
  });

  it('checks SKU existence with trimmed, case-insensitive comparison', () => {
    variants.create(createDraft({ sku: 'COLOR-RED' }));
    expect(variants.skuExistsForProduct('product-001', 'color-red')).toBe(true);
    expect(variants.skuExistsForProduct('product-001', 'COLOR-RED')).toBe(true);
    expect(variants.skuExistsForProduct('product-001', 'blue-red')).toBe(false);
    expect(variants.skuExistsForProduct('product-002', 'color-red')).toBe(false);
  });
});
