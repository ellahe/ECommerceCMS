import { TestBed } from '@angular/core/testing';
import type { Attribute, AttributeDraft, AttributeType } from '../products/product.models';
import { AttributesService } from './attributes.service';

const createDraft = (overrides: Partial<AttributeDraft> = {}): AttributeDraft => ({
  name: { en: 'Color', fa: 'رنگ', de: 'Farbe', ar: 'لون' },
  type: 'select' as AttributeType,
  values: [],
  isActive: true,
  ...overrides
});

describe('AttributesService', () => {
  let attributes: AttributesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    attributes = TestBed.inject(AttributesService);
  });

  it('creates, updates, and deletes attributes in the shared signal store', () => {
    const created = attributes.create(createDraft());
    expect(attributes.getById(created.id)?.name.en).toBe('Color');
    expect(created.isActive).toBe(true);

    attributes.update(created.id, createDraft({ name: { en: 'Color Updated', fa: 'رنگ به‌روزرسانی', de: 'Farbe Aktualisiert', ar: 'لون محدث' } }));
    expect(attributes.getById(created.id)?.name.en).toBe('Color Updated');
    expect(attributes.getById(created.id)?.name.fa).toBe('رنگ به‌روزرسانی');
    expect(attributes.getById(created.id)?.name.de).toBe('Farbe Aktualisiert');

    expect(attributes.delete(created.id)).toBe(true);
    expect(attributes.getById(created.id)).toBeUndefined();
  });

  it('checks attribute name uniqueness across all localized values with trimmed, case-insensitive comparison', () => {
    expect(attributes.nameExists('  Color  ')).toBe(true);
    expect(attributes.nameExists('COLOR')).toBe(true);
    expect(attributes.nameExists('رنگ')).toBe(true);
    expect(attributes.nameExists('FARBE')).toBe(true);
    expect(attributes.nameExists('New Attribute')).toBe(false);

    const attribute = attributes.getById('color');
    expect(attributes.nameExists('Color', attribute?.id)).toBe(false);
  });

  it('prevents deletion of an attribute referenced by existing products', () => {
    expect(attributes.delete('color')).toBe(false);
    expect(attributes.getById('color')).toBeDefined();
  });

  it('deletes an attribute not referenced by any product', () => {
    const created = attributes.create(createDraft({ name: { en: 'Unused Attribute', fa: 'ویژگی استفاده نشده', de: 'Nicht verwendetes Attribut', ar: 'سمة غير مستخدمة' }, type: 'text' }));
    expect(attributes.delete(created.id)).toBe(true);
    expect(attributes.getById(created.id)).toBeUndefined();
  });

  it('returns false when deleting a non-existent attribute', () => {
    expect(attributes.delete('non-existent-id')).toBe(false);
  });

  it('exposes attributes as a read-only signal that reacts to changes', () => {
    const initial = attributes.attributes().length;
    const created = attributes.create(createDraft());
    expect(attributes.attributes()).toHaveLength(initial + 1);

    attributes.delete(created.id);
    expect(attributes.attributes()).toHaveLength(initial);
  });

  it('filters active attributes', () => {
    const active = attributes.activeAttributes();
    expect(active.every(a => a.isActive)).toBe(true);
    expect(active.some(a => a.id === 'color')).toBe(true);
    expect(active.some(a => a.id === 'discontinued')).toBe(false);
  });

  it('filters inactive attributes', () => {
    const inactive = attributes.inactiveAttributes();
    expect(inactive.every(a => !a.isActive)).toBe(true);
    expect(inactive.some(a => a.id === 'discontinued')).toBe(true);
  });

  it('toggles attribute active status', () => {
    const updated = attributes.setActive('color', false);
    expect(updated?.isActive).toBe(false);
    expect(attributes.getById('color')?.isActive).toBe(false);

    attributes.setActive('color', true);
    expect(attributes.getById('color')?.isActive).toBe(true);
  });

  it('returns undefined when toggling non-existent attribute', () => {
    expect(attributes.setActive('non-existent-id', false)).toBeUndefined();
  });

  it('adds, updates, and deletes attribute values', () => {
    const created = attributes.create(createDraft({ type: 'select' as AttributeType }));
    const attributeId = created.id;

    const added = attributes.addValue(attributeId, { en: 'Red', fa: 'قرمز', de: 'Rot', ar: 'أحمر' });
    expect(added).toBeDefined();
    expect(attributes.getById(attributeId)?.values).toHaveLength(1);

    const updated = attributes.updateValue(attributeId, added!.id, { en: 'Blue', fa: 'آبی', de: 'Blau', ar: 'أزرق' });
    expect(updated?.value.en).toBe('Blue');

    expect(attributes.deleteValue(attributeId, added!.id)).toBe(true);
    expect(attributes.getById(attributeId)?.values).toHaveLength(0);
  });

  it('detects duplicate attribute values', () => {
    const attribute = attributes.getById('color');
    expect(attribute).toBeDefined();
    expect(attributes.valueExists('color', 'Red')).toBe(true);
    expect(attributes.valueExists('color', 'RED')).toBe(true);
    expect(attributes.valueExists('color', 'قرمز')).toBe(true);
    expect(attributes.valueExists('color', 'New Value')).toBe(false);
  });

  it('returns undefined when toggling non-existent attribute value', () => {
    expect(attributes.updateValue('non-existent', 'value-id', { en: 'X', fa: 'ی', de: 'X', ar: 'س' })).toBeUndefined();
    expect(attributes.deleteValue('non-existent', 'value-id')).toBe(false);
  });
});
