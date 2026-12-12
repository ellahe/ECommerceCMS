import { Injectable, signal, inject } from '@angular/core';
import type { ProductInventory, Variant, VariantDraft } from '../products/product.models';
import { PRODUCT_VARIANTS } from '../products/product-mock-data';
import { ProductsService } from '../products/products.service';

const createVariantId = (): string => crypto.randomUUID();

@Injectable({ providedIn: 'root' })
export class VariantsService {
  private readonly productsService = inject(ProductsService);
  private readonly variantState = signal<Variant[]>(PRODUCT_VARIANTS.map(variant => ({
    ...variant,
    attributes: { ...variant.attributes },
    inventory: variant.inventory ? { ...variant.inventory } : null
  })));
  readonly variants = this.variantState.asReadonly();

  getById(id: string): Variant | undefined {
    return this.variantState().find(variant => variant.id === id);
  }

  variantsForProduct(productId: string): Variant[] {
    return this.variantState().filter(variant => variant.productId === productId);
  }

  skuExistsForProduct(productId: string, sku: string, exceptId?: string): boolean {
    const normalizedSku = sku.trim().toLocaleLowerCase();
    return this.variantState().some(variant => {
      if (variant.id === exceptId) {
        return false;
      }
      return variant.productId === productId && variant.sku.toLocaleLowerCase() === normalizedSku;
    });
  }

  combinationExists(productId: string, attributes: Record<string, string | string[]>, exceptId?: string): boolean {
    const normalizedNext = this.normalizeAttributes(attributes);
    return this.variantState().some(variant => {
      if (variant.id === exceptId) {
        return false;
      }
      if (variant.productId !== productId) {
        return false;
      }
      return this.attributesEqual(normalizedNext, this.normalizeAttributes(variant.attributes));
    });
  }

  productExists(productId: string): boolean {
    return this.productsService.getById(productId) !== undefined;
  }

  create(draft: VariantDraft): Variant | undefined {
    if (!this.productExists(draft.productId)) {
      return undefined;
    }
    if (this.skuExistsForProduct(draft.productId, draft.sku)) {
      return undefined;
    }
    if (this.combinationExists(draft.productId, draft.attributes)) {
      return undefined;
    }
    const variant: Variant = {
      ...draft,
      id: createVariantId(),
      attributes: { ...draft.attributes },
      inventory: draft.inventory ? { ...draft.inventory } : null
    };
    this.variantState.update(variants => [variant, ...variants]);
    return variant;
  }

  update(id: string, draft: VariantDraft): Variant | undefined {
    const existing = this.getById(id);
    if (!existing || !this.productExists(draft.productId)) {
      return undefined;
    }
    if (this.skuExistsForProduct(draft.productId, draft.sku, id)) {
      return undefined;
    }
    if (this.combinationExists(draft.productId, draft.attributes, id)) {
      return undefined;
    }
    let updated: Variant | undefined;
    this.variantState.update(variants => variants.map(variant => {
      if (variant.id !== id) {
        return variant;
      }
      updated = { ...draft, id, attributes: { ...draft.attributes }, inventory: draft.inventory ? { ...draft.inventory } : null };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.variantState().some(variant => variant.id === id);
    if (!exists) {
      return false;
    }
    this.variantState.update(variants => variants.filter(variant => variant.id !== id));
    return true;
  }

  setActive(id: string, isActive: boolean): Variant | undefined {
    let updated: Variant | undefined;
    this.variantState.update(variants => variants.map(variant => {
      if (variant.id !== id) {
        return variant;
      }
      updated = { ...variant, isActive };
      return updated;
    }));
    return updated;
  }

  activeVariants(productId?: string): Variant[] {
    return this.variantState().filter(variant => variant.isActive && (productId === undefined || variant.productId === productId));
  }

  inactiveVariants(productId?: string): Variant[] {
    return this.variantState().filter(variant => !variant.isActive && (productId === undefined || variant.productId === productId));
  }

  private normalizeAttributes(attributes: Record<string, string | string[]>): Record<string, string | string[]> {
    const result: Record<string, string | string[]> = {};
    for (const key of Object.keys(attributes).sort()) {
      const value = attributes[key];
      result[key] = Array.isArray(value) ? [...value].sort() : value;
    }
    return result;
  }

  private attributesEqual(a: Record<string, string | string[]>, b: Record<string, string | string[]>): boolean {
    const aKeys = Object.keys(a).sort();
    const bKeys = Object.keys(b).sort();
    if (aKeys.length !== bKeys.length || aKeys.join(',') !== bKeys.join(',')) {
      return false;
    }
    return aKeys.every(key => {
      const va = a[key];
      const vb = b[key];
      if (Array.isArray(va) && Array.isArray(vb)) {
        return va.length === vb.length && va.every((v, i) => v === vb[i]);
      }
      return va === vb;
    });
  }
}
