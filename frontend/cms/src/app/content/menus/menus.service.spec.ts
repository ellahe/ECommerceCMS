import { TestBed } from '@angular/core/testing';
import type { MenuDraft } from './menu.models';
import { MenusService } from './menus.service';

const draft = (overrides: Partial<MenuDraft> = {}): MenuDraft => ({
  name: 'Test Menu',
  location: 'header',
  description: 'Test description.',
  status: 'inactive',
  items: [
    { id: 'test-item-01', label: 'Home', url: '/', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
    { id: 'test-item-02', label: 'Shop', url: '/collections', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false }
  ],
  ...overrides
});

describe('MenusService', () => {
  let service: MenusService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MenusService);
  });

  it('seeds main navigation and footer menus with unique names and both statuses', () => {
    const menus = service.menus();

    expect(menus.length).toBeGreaterThanOrEqual(10);
    expect(menus.some(menu => menu.name === 'Main Navigation')).toBe(true);
    expect(menus.some(menu => menu.name === 'Footer')).toBe(true);
    expect(menus.some(menu => menu.status === 'active')).toBe(true);
    expect(menus.some(menu => menu.status === 'inactive')).toBe(true);
    expect(menus.some(menu => menu.items.some(item => item.parentId !== null))).toBe(true);
    expect(new Set(menus.map(menu => menu.name.toLocaleLowerCase())).size).toBe(menus.length);
    expect(service.getById('menu-001')?.items.length).toBeGreaterThan(0);
    expect(service.getById('missing-menu')).toBeUndefined();
  });

  it('checks duplicate names case-insensitively while excluding the edited menu', () => {
    expect(service.nameExists('main navigation')).toBe(true);
    expect(service.nameExists('  MAIN NAVIGATION  ')).toBe(true);
    expect(service.nameExists('Main Navigation', 'menu-001')).toBe(false);
    expect(service.nameExists('Main Navigation', 'menu-002')).toBe(true);
    expect(service.nameExists('Fresh Menu')).toBe(false);
  });

  it('creates a trimmed menu with timestamps and cloned items', () => {
    const sourceItems = draft().items;
    const created = service.create(draft({
      name: '  Test Menu  ',
      description: '  Test description.  ',
      items: sourceItems.map(item => ({ ...item, label: `  ${item.label}  `, url: `  ${item.url}  ` }))
    }));

    expect(created.id).toBeTruthy();
    expect(created.name).toBe('Test Menu');
    expect(created.description).toBe('Test description.');
    expect(created.items[0].label).toBe('Home');
    expect(created.items[0].url).toBe('/');
    expect(created.createdAt).toBeTruthy();
    expect(created.updatedAt).toBe(created.createdAt);
    expect(service.menus()[0].id).toBe(created.id);
    expect(service.menus()).toHaveLength(13);
    expect(created.items).not.toBe(sourceItems);
    expect(created.items[0]).not.toBe(sourceItems[0]);
  });

  it('updates a menu, replaces items, and preserves the created date', () => {
    const before = service.getById('menu-001')!;
    const updated = service.update('menu-001', draft({
      name: '  Main Navigation Updated  ',
      location: 'footer',
      status: 'inactive',
      items: [{ id: 'new-item', label: '  Start  ', url: '  /  ', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false }]
    }));

    expect(updated?.name).toBe('Main Navigation Updated');
    expect(updated?.location).toBe('footer');
    expect(updated?.status).toBe('inactive');
    expect(updated?.items).toHaveLength(1);
    expect(updated?.items[0].label).toBe('Start');
    expect(updated?.items[0].url).toBe('/');
    expect(updated?.createdAt).toBe(before.createdAt);
    expect(updated?.updatedAt).not.toBe(before.updatedAt);
    expect(service.update('missing-menu', draft())).toBeUndefined();
  });

  it('deletes a menu and reports unknown ids', () => {
    expect(service.delete('menu-012')).toBe(true);
    expect(service.getById('menu-012')).toBeUndefined();
    expect(service.delete('menu-012')).toBe(false);
    expect(service.menus()).toHaveLength(11);
  });

  it('activates and deactivates a menu', () => {
    const deactivated = service.setStatus('menu-001', 'inactive');
    expect(deactivated?.status).toBe('inactive');
    expect(service.getById('menu-001')?.status).toBe('inactive');

    const activated = service.setStatus('menu-001', 'active');
    expect(activated?.status).toBe('active');
    expect(service.setStatus('missing-menu', 'active')).toBeUndefined();
  });
});
