import { TestBed } from '@angular/core/testing';
import type { BrandDraft } from '../products/product.models';
import { BrandsService } from './brands.service';

const createDraft = (overrides: Partial<BrandDraft> = {}): BrandDraft => ({
  name: { en: 'Test Brand', fa: 'برند تست', de: 'Testmarke', ar: 'علامة تجارية تجريبية' },
  description: { en: 'A test brand', fa: 'یک برند تست', de: 'Eine Testmarke', ar: 'علامة تجارية تجريبية' },
  logoUrl: '',
  isActive: true,
  ...overrides
});

describe('BrandsService', () => {
  let brands: BrandsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    brands = TestBed.inject(BrandsService);
  });

  it('creates, updates, and deletes brands in the shared signal store', () => {
    const created = brands.create(createDraft());
    expect(brands.getById(created.id)?.name.en).toBe('Test Brand');
    expect(created.isActive).toBe(true);

    brands.update(created.id, createDraft({ name: { en: 'Test Brand Updated', fa: 'برند تست به‌روزرسانی', de: 'Testmarke Aktualisiert', ar: 'علامة تجارية تجريبية محدثة' } }));
    expect(brands.getById(created.id)?.name.en).toBe('Test Brand Updated');
    expect(brands.getById(created.id)?.name.fa).toBe('برند تست به‌روزرسانی');
    expect(brands.getById(created.id)?.name.de).toBe('Testmarke Aktualisiert');

    expect(brands.delete(created.id)).toBe(true);
    expect(brands.getById(created.id)).toBeUndefined();
  });

  it('checks brand name uniqueness across all localized values with trimmed, case-insensitive comparison', () => {
    expect(brands.nameExists('  Nava  ')).toBe(true);
    expect(brands.nameExists('NAVA')).toBe(true);
    expect(brands.nameExists('ناوا')).toBe(true);
    expect(brands.nameExists('NAVA')).toBe(true);
    expect(brands.nameExists('New Brand')).toBe(false);

    const brand = brands.getById('nava');
    expect(brands.nameExists('Nava', brand?.id)).toBe(false);
  });

  it('prevents deletion of a brand referenced by existing products', () => {
    expect(brands.delete('nava')).toBe(false);
    expect(brands.getById('nava')).toBeDefined();
  });

  it('deletes a brand not referenced by any product', () => {
    const created = brands.create(createDraft({ name: { en: 'Unused Brand', fa: 'برند استفاده نشده', de: 'Unbenutzte Marke', ar: 'علامة تجارية غير مستخدمة' }, isActive: true }));
    expect(brands.delete(created.id)).toBe(true);
    expect(brands.getById(created.id)).toBeUndefined();
  });

  it('returns false when deleting a non-existent brand', () => {
    expect(brands.delete('non-existent-id')).toBe(false);
  });

  it('exposes brands as a read-only signal that reacts to changes', () => {
    const initial = brands.brands().length;
    const created = brands.create(createDraft());
    expect(brands.brands()).toHaveLength(initial + 1);

    brands.delete(created.id);
    expect(brands.brands()).toHaveLength(initial);
  });

  it('filters active brands', () => {
    const active = brands.activeBrands();
    expect(active.every(b => b.isActive)).toBe(true);
    expect(active.some(b => b.id === 'nava')).toBe(true);
    expect(active.some(b => b.id === 'other')).toBe(false);
  });

  it('filters inactive brands', () => {
    const inactive = brands.inactiveBrands();
    expect(inactive.every(b => !b.isActive)).toBe(true);
    expect(inactive.some(b => b.id === 'other')).toBe(true);
  });

  it('toggles brand active status', () => {
    const updated = brands.setActive('nava', false);
    expect(updated?.isActive).toBe(false);
    expect(brands.getById('nava')?.isActive).toBe(false);

    brands.setActive('nava', true);
    expect(brands.getById('nava')?.isActive).toBe(true);
  });

  it('returns undefined when toggling non-existent brand', () => {
    expect(brands.setActive('non-existent-id', false)).toBeUndefined();
  });
});
