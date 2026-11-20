import { Injectable, signal, inject } from '@angular/core';
import type { AdminLanguage } from '../navigation/admin-menu.config';
import type { Attribute, AttributeDraft, AttributeValue } from '../products/product.models';
import { PRODUCT_ATTRIBUTES } from '../products/product-mock-data';
import { ProductsService } from '../products/products.service';

const createValueId = (): string => crypto.randomUUID();

const createDraftValue = (value: Record<AdminLanguage, string>): AttributeValue => ({ id: createValueId(), value: { ...value } });

@Injectable({ providedIn: 'root' })
export class AttributesService {
  private readonly productsService = inject(ProductsService);
  private readonly attributeState = signal<Attribute[]>(PRODUCT_ATTRIBUTES.map(attribute => ({ ...attribute, name: { ...attribute.name }, values: attribute.values.map(v => ({ ...v, value: { ...v.value } })) })));
  readonly attributes = this.attributeState.asReadonly();

  getById(id: string): Attribute | undefined {
    return this.attributeState().find(attribute => attribute.id === id);
  }

  nameExists(name: string, exceptId?: string): boolean {
    const normalized = name.trim().toLocaleLowerCase();
    return this.attributeState().some(attribute => {
      if (attribute.id === exceptId) {
        return false;
      }
      return Object.values(attribute.name).some(value => value.trim().toLocaleLowerCase() === normalized);
    });
  }

  valueExists(attributeId: string, value: string, exceptValueId?: string): boolean {
    const normalized = value.trim().toLocaleLowerCase();
    const attribute = this.getById(attributeId);
    if (!attribute) {
      return false;
    }
    return attribute.values.some(v => {
      if (v.id === exceptValueId) {
        return false;
      }
      return Object.values(v.value).some(v2 => v2.trim().toLocaleLowerCase() === normalized);
    });
  }

  create(draft: AttributeDraft): Attribute {
    const attribute: Attribute = {
      ...draft,
      id: crypto.randomUUID(),
      values: draft.values.map(v => ({ id: createValueId(), value: { ...v.value } }))
    };
    this.attributeState.update(attributes => [attribute, ...attributes]);
    return attribute;
  }

  update(id: string, draft: AttributeDraft): Attribute | undefined {
    let updated: Attribute | undefined;
    this.attributeState.update(attributes => attributes.map(attribute => {
      if (attribute.id !== id) {
        return attribute;
      }
      updated = { ...draft, id, values: draft.values.map(v => ({ id: createValueId(), value: { ...v.value } })) };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.attributeState().some(attribute => attribute.id === id);
    if (!exists) {
      return false;
    }

    const inUse = this.productsService.products().some(product => product.attributes?.[id] !== undefined);
    if (inUse) {
      return false;
    }

    this.attributeState.update(attributes => attributes.filter(attribute => attribute.id !== id));
    return true;
  }

  setActive(id: string, isActive: boolean): Attribute | undefined {
    let updated: Attribute | undefined;
    this.attributeState.update(attributes => attributes.map(attribute => {
      if (attribute.id !== id) {
        return attribute;
      }
      updated = { ...attribute, isActive };
      return updated;
    }));
    return updated;
  }

  addValue(attributeId: string, value: Record<AdminLanguage, string>): AttributeValue | undefined {
    let created: AttributeValue | undefined;
    this.attributeState.update(attributes => attributes.map(attribute => {
      if (attribute.id !== attributeId) {
        return attribute;
      }
      created = createDraftValue(value);
      attribute.values.push(created);
      return attribute;
    }));
    return created;
  }

  updateValue(attributeId: string, valueId: string, value: Record<AdminLanguage, string>): AttributeValue | undefined {
    let updated: AttributeValue | undefined;
    this.attributeState.update(attributes => attributes.map(attribute => {
      if (attribute.id !== attributeId) {
        return attribute;
      }
      const existing = attribute.values.find(v => v.id === valueId);
      if (!existing) {
        return attribute;
      }
      existing.value = { ...value };
      updated = existing;
      return attribute;
    }));
    return updated;
  }

  deleteValue(attributeId: string, valueId: string): boolean {
    let deleted = false;
    this.attributeState.update(attributes => attributes.map(attribute => {
      if (attribute.id !== attributeId) {
        return attribute;
      }
      const before = attribute.values.length;
      attribute.values = attribute.values.filter(v => v.id !== valueId);
      deleted = attribute.values.length !== before;
      return attribute;
    }));
    return deleted;
  }

  activeAttributes(): Attribute[] {
    return this.attributeState().filter(attribute => attribute.isActive);
  }

  inactiveAttributes(): Attribute[] {
    return this.attributeState().filter(attribute => !attribute.isActive);
  }
}
