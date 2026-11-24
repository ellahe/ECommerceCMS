import { Injectable, signal } from '@angular/core';
import type { CustomerGroup, CustomerGroupDraft } from './customer.models';
import { MOCK_CUSTOMER_GROUPS } from './customer-groups.mock';

@Injectable({ providedIn: 'root' })
export class CustomerGroupsService {
  private readonly groupState = signal<CustomerGroup[]>(MOCK_CUSTOMER_GROUPS.map(group => ({ ...group })));
  readonly groups = this.groupState.asReadonly();

  getById(id: string): CustomerGroup | undefined {
    return this.groupState().find(group => group.id === id);
  }

  create(draft: CustomerGroupDraft): CustomerGroup {
    const group: CustomerGroup = {
      id: crypto.randomUUID(),
      name: draft.name.trim(),
      localizedName: { en: draft.name.trim(), fa: draft.name.trim(), de: draft.name.trim(), ar: draft.name.trim() },
      description: draft.description?.trim(),
      localizedDescription: draft.description ? { en: draft.description.trim(), fa: draft.description.trim(), de: draft.description.trim(), ar: draft.description.trim() } : undefined,
      discountPercent: draft.discountPercent,
      isActive: draft.isActive
    };
    this.groupState.update(groups => [...groups, group]);
    return group;
  }

  update(id: string, draft: CustomerGroupDraft): CustomerGroup | undefined {
    let updated: CustomerGroup | undefined;
    this.groupState.update(groups => groups.map(group => {
      if (group.id !== id) {
        return group;
      }
      updated = {
        ...group,
        name: draft.name.trim(),
        localizedName: { en: draft.name.trim(), fa: draft.name.trim(), de: draft.name.trim(), ar: draft.name.trim() },
        description: draft.description?.trim(),
        localizedDescription: draft.description ? { en: draft.description.trim(), fa: draft.description.trim(), de: draft.description.trim(), ar: draft.description.trim() } : undefined,
        discountPercent: draft.discountPercent,
        isActive: draft.isActive
      };
      return updated;
    }));
    return updated;
  }

  delete(id: string, customerCount: number): boolean {
    if (customerCount > 0) {
      return false;
    }
    this.groupState.update(groups => groups.filter(group => group.id !== id));
    return true;
  }

  setActive(id: string, isActive: boolean): void {
    this.groupState.update(groups => groups.map(group =>
      group.id === id ? { ...group, isActive } : group
    ));
  }

  nameExists(name: string, excludeId?: string): boolean {
    const normalized = name.trim().toLowerCase();
    return this.groupState().some(group =>
      group.name.toLowerCase() === normalized && group.id !== excludeId
    );
  }
}
