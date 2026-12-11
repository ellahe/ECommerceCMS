import { computed, Injectable, signal } from '@angular/core';
import { MOCK_SHIPPING_METHODS } from './shipping-methods.mock';
import type { ShippingMethod, ShippingMethodDraft } from './shipping-method.models';

@Injectable({ providedIn: 'root' })
export class ShippingMethodsService {
  private readonly methodState = signal<ShippingMethod[]>(
    MOCK_SHIPPING_METHODS.map(method => ({ ...method }))
  );

  readonly methods = this.methodState.asReadonly();
  readonly activeMethods = computed(() => this.methodState().filter(method => method.isActive));
  readonly inactiveMethods = computed(() => this.methodState().filter(method => !method.isActive));

  getById(id: string): ShippingMethod | undefined {
    return this.methodState().find(method => method.id === id);
  }

  nameExists(name: string, exceptId?: string): boolean {
    const normalizedName = name.trim().toLocaleLowerCase();
    return this.methodState().some(
      method => method.id !== exceptId && method.name.trim().toLocaleLowerCase() === normalizedName
    );
  }

  create(draft: ShippingMethodDraft): ShippingMethod {
    const method: ShippingMethod = {
      ...draft,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    this.methodState.update(methods => [method, ...methods]);
    return method;
  }

  update(id: string, draft: ShippingMethodDraft): ShippingMethod | undefined {
    let updated: ShippingMethod | undefined;
    this.methodState.update(methods => methods.map(method => {
      if (method.id !== id) {
        return method;
      }
      updated = {
        ...draft,
        id,
        createdAt: method.createdAt,
        updatedAt: new Date().toISOString()
      };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.methodState().some(method => method.id === id);
    if (!exists) {
      return false;
    }
    this.methodState.update(methods => methods.filter(method => method.id !== id));
    return true;
  }

  setActive(id: string, isActive: boolean): ShippingMethod | undefined {
    let updated: ShippingMethod | undefined;
    this.methodState.update(methods => methods.map(method => {
      if (method.id !== id) {
        return method;
      }
      updated = { ...method, isActive, updatedAt: new Date().toISOString() };
      return updated;
    }));
    return updated;
  }
}
