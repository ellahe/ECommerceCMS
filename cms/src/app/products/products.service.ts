import { Injectable, signal } from '@angular/core';
import type { Product, ProductDraft, PublicationStatus } from './product.models';
import { MOCK_PRODUCTS } from './product-mock-data';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly productState = signal<Product[]>(MOCK_PRODUCTS.map(product => ({ ...product, galleryImages: [...product.galleryImages] })));
  readonly products = this.productState.asReadonly();

  getById(id: string): Product | undefined {
    return this.productState().find(product => product.id === id);
  }

  skuExists(sku: string, exceptId?: string): boolean {
    const normalizedSku = sku.trim().toLocaleLowerCase();
    return this.productState().some(product => product.id !== exceptId && product.sku.toLocaleLowerCase() === normalizedSku);
  }

  create(draft: ProductDraft): Product {
    const product: Product = { ...draft, id: crypto.randomUUID(), galleryImages: [...draft.galleryImages] };
    this.productState.update(products => [product, ...products]);
    return product;
  }

  update(id: string, draft: ProductDraft): Product | undefined {
    let updated: Product | undefined;
    this.productState.update(products => products.map(product => {
      if (product.id !== id) {
        return product;
      }
      updated = { ...draft, id, galleryImages: [...draft.galleryImages] };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.productState().some(product => product.id === id);
    if (!exists) {
      return false;
    }
    this.productState.update(products => products.filter(product => product.id !== id));
    return true;
  }

  setPublicationStatus(id: string, publicationStatus: PublicationStatus): void {
    this.productState.update(products => products.map(product => product.id === id ? { ...product, publicationStatus } : product));
  }
}
