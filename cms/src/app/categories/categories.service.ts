import { Injectable, signal, inject } from '@angular/core';
import type { Category, CategoryDraft } from '../products/product.models';
import { PRODUCT_CATEGORIES } from '../products/product-mock-data';
import { ProductsService } from '../products/products.service';

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  private readonly productsService = inject(ProductsService);
  private readonly categoryState = signal<Category[]>(PRODUCT_CATEGORIES.map(category => ({ ...category, name: { ...category.name } })));
  readonly categories = this.categoryState.asReadonly();

  getById(id: string): Category | undefined {
    return this.categoryState().find(category => category.id === id);
  }

  nameExists(name: string, exceptId?: string): boolean {
    const normalized = name.trim().toLocaleLowerCase();
    return this.categoryState().some(category => {
      if (category.id === exceptId) {
        return false;
      }
      return Object.values(category.name).some(value => value.trim().toLocaleLowerCase() === normalized);
    });
  }

  create(draft: CategoryDraft): Category {
    const category: Category = { ...draft, id: crypto.randomUUID() };
    this.categoryState.update(categories => [category, ...categories]);
    return category;
  }

  update(id: string, draft: CategoryDraft): Category | undefined {
    let updated: Category | undefined;
    this.categoryState.update(categories => categories.map(category => {
      if (category.id !== id) {
        return category;
      }
      updated = { ...draft, id, name: { ...draft.name } };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.categoryState().some(category => category.id === id);
    if (!exists) {
      return false;
    }

    const inUse = this.productsService.products().some(product => product.categoryId === id);
    if (inUse) {
      return false;
    }

    this.categoryState.update(categories => categories.filter(category => category.id !== id));
    return true;
  }
}
