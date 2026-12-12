import { Injectable, signal } from '@angular/core';
import type { Menu, MenuDraft, MenuStatus } from './menu.models';
import { MOCK_MENUS } from './menus.mock';

const cloneItems = (menu: Menu) => menu.items.map(item => ({ ...item }));

@Injectable({ providedIn: 'root' })
export class MenusService {
  private readonly menuState = signal<Menu[]>(MOCK_MENUS.map(menu => ({ ...menu, items: cloneItems(menu) })));
  readonly menus = this.menuState.asReadonly();

  getById(id: string): Menu | undefined {
    return this.menuState().find(menu => menu.id === id);
  }

  nameExists(name: string, exceptId?: string): boolean {
    const normalized = name.trim().toLocaleLowerCase();
    return this.menuState().some(menu => menu.id !== exceptId && menu.name.toLocaleLowerCase() === normalized);
  }

  create(draft: MenuDraft): Menu {
    const timestamp = new Date().toISOString();
    const menu: Menu = {
      ...draft,
      name: draft.name.trim(),
      description: draft.description.trim(),
      items: draft.items.map(item => ({ ...item, label: item.label.trim(), url: item.url.trim() })),
      id: crypto.randomUUID(),
      createdAt: timestamp,
      updatedAt: timestamp
    };
    this.menuState.update(menus => [menu, ...menus]);
    return menu;
  }

  update(id: string, draft: MenuDraft): Menu | undefined {
    let updated: Menu | undefined;
    this.menuState.update(menus => menus.map(menu => {
      if (menu.id !== id) {
        return menu;
      }
      updated = {
        ...menu,
        ...draft,
        name: draft.name.trim(),
        description: draft.description.trim(),
        items: draft.items.map(item => ({ ...item, label: item.label.trim(), url: item.url.trim() })),
        id,
        updatedAt: new Date().toISOString()
      };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.menuState().some(menu => menu.id === id);
    if (!exists) {
      return false;
    }
    this.menuState.update(menus => menus.filter(menu => menu.id !== id));
    return true;
  }

  setStatus(id: string, status: MenuStatus): Menu | undefined {
    let updated: Menu | undefined;
    this.menuState.update(menus => menus.map(menu => {
      if (menu.id !== id) {
        return menu;
      }
      updated = { ...menu, status, updatedAt: new Date().toISOString() };
      return updated;
    }));
    return updated;
  }
}
