import { TestBed } from '@angular/core/testing';
import type { CategoryDraft } from '../products/product.models';
import { CategoriesService } from './categories.service';

const createDraft = (overrides: Partial<CategoryDraft> = {}): CategoryDraft => ({
  name: { en: 'Electronics Accessories', fa: 'لوازم جانبی الکترونیک', de: 'Elektronik-Zubehör', ar: 'ملحقات الإلكترونيات' },
  ...overrides
});

describe('CategoriesService', () => {
  let categories: CategoriesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    categories = TestBed.inject(CategoriesService);
  });

  it('creates, updates, and deletes categories in the shared signal store', () => {
    const created = categories.create(createDraft());
    expect(categories.getById(created.id)?.name.en).toBe('Electronics Accessories');

    categories.update(created.id, createDraft({ name: { en: 'Electronics Accessories Updated', fa: 'لوازم جانبی ویرایش‌شده', de: 'Aktualisiert', ar: 'ملحقات الإلكترونيات المحدثة' } }));
    expect(categories.getById(created.id)?.name.en).toBe('Electronics Accessories Updated');
    expect(categories.getById(created.id)?.name.fa).toBe('لوازم جانبی ویرایش‌شده');

    expect(categories.delete(created.id)).toBe(true);
    expect(categories.getById(created.id)).toBeUndefined();
  });

  it('checks category name uniqueness across all localized values with trimmed, case-insensitive comparison', () => {
    expect(categories.nameExists('  Mobile & accessories  ')).toBe(true);
    expect(categories.nameExists('MOBILE & ACCESSORIES')).toBe(true);
    expect(categories.nameExists('موبایل و لوازم جانبی')).toBe(true);
    expect(categories.nameExists('MOBILGERÄTE & ZUBEHÖR')).toBe(true);
    expect(categories.nameExists('New Category')).toBe(false);

    const category = categories.getById('electronics');
    expect(categories.nameExists('Mobile & accessories', category?.id)).toBe(false);
  });

  it('prevents deletion of a category referenced by existing products', () => {
    expect(categories.delete('electronics')).toBe(false);
    expect(categories.getById('electronics')).toBeDefined();
  });

  it('deletes a category not referenced by any product', () => {
    const created = categories.create(createDraft({ name: { en: 'Unused Category', fa: 'دسته‌بندی استفاده نشده', de: 'Unbenutzte Kategorie', ar: 'تصنيف غير مستخدم' } }));
    expect(categories.delete(created.id)).toBe(true);
    expect(categories.getById(created.id)).toBeUndefined();
  });

  it('returns false when deleting a non-existent category', () => {
    expect(categories.delete('non-existent-id')).toBe(false);
  });

  it('exposes categories as a read-only signal that reacts to changes', () => {
    const initial = categories.categories().length;
    const created = categories.create(createDraft());
    expect(categories.categories()).toHaveLength(initial + 1);

    categories.delete(created.id);
    expect(categories.categories()).toHaveLength(initial);
  });
});
