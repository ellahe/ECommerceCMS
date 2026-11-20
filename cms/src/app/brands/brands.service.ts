import { Injectable, signal, inject } from '@angular/core';
import type { Brand, BrandDraft } from '../products/product.models';
import { PRODUCT_BRANDS } from '../products/product-mock-data';
import { ProductsService } from '../products/products.service';

@Injectable({ providedIn: 'root' })
export class BrandsService {
  private readonly productsService = inject(ProductsService);
  private readonly brandState = signal<Brand[]>(PRODUCT_BRANDS.map(brand => ({ ...brand, name: { ...brand.name }, description: brand.description ? { ...brand.description } : undefined })));
  readonly brands = this.brandState.asReadonly();

  getById(id: string): Brand | undefined {
    return this.brandState().find(brand => brand.id === id);
  }

  nameExists(name: string, exceptId?: string): boolean {
    const normalized = name.trim().toLocaleLowerCase();
    return this.brandState().some(brand => {
      if (brand.id === exceptId) {
        return false;
      }
      return Object.values(brand.name).some(value => value.trim().toLocaleLowerCase() === normalized);
    });
  }

  create(draft: BrandDraft): Brand {
    const brand: Brand = { ...draft, id: crypto.randomUUID(), isActive: draft.isActive ?? true };
    this.brandState.update(brands => [brand, ...brands]);
    return brand;
  }

  update(id: string, draft: BrandDraft): Brand | undefined {
    let updated: Brand | undefined;
    this.brandState.update(brands => brands.map(brand => {
      if (brand.id !== id) {
        return brand;
      }
      updated = { ...draft, id, name: { ...draft.name }, description: draft.description ? { ...draft.description } : undefined, logoUrl: draft.logoUrl, isActive: draft.isActive ?? true };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.brandState().some(brand => brand.id === id);
    if (!exists) {
      return false;
    }

    const inUse = this.productsService.products().some(product => product.brandId === id);
    if (inUse) {
      return false;
    }

    this.brandState.update(brands => brands.filter(brand => brand.id !== id));
    return true;
  }

  setActive(id: string, isActive: boolean): Brand | undefined {
    let updated: Brand | undefined;
    this.brandState.update(brands => brands.map(brand => {
      if (brand.id !== id) {
        return brand;
      }
      updated = { ...brand, isActive };
      return updated;
    }));
    return updated;
  }

  activeBrands(): Brand[] {
    return this.brandState().filter(brand => brand.isActive);
  }

  inactiveBrands(): Brand[] {
    return this.brandState().filter(brand => !brand.isActive);
  }
}
