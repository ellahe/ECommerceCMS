import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import type { MenuItem } from './menu.models';
import { MenuFormPage } from './menu-form-page';
import { MenusListPage } from './menus-list-page';
import { MenusService } from './menus.service';

interface MenuFormInternals {
  form: {
    controls: Record<string, {
      setValue: (value: unknown) => void;
      hasError: (error: string) => boolean;
      disabled: boolean;
      value: unknown;
    }>;
    invalid: boolean;
    getRawValue: () => Record<string, unknown>;
  };
  itemForm: {
    controls: Record<string, {
      setValue: (value: unknown) => void;
      hasError: (error: string) => boolean;
      disabled: boolean;
      value: unknown;
    }>;
    invalid: boolean;
    hasError: (error: string) => boolean;
    getRawValue: () => Record<string, unknown>;
  };
  isEditing: boolean;
  menuId: string | null;
  items: { (): MenuItem[]; set: (value: MenuItem[]) => void };
  structure: () => Array<{ id: string; label: string; depth: number }>;
  parentOptions: () => Array<{ id: string; label: string }>;
  itemError: () => string | null;
  editingItemId: () => string | null;
  itemEditorOpen: () => boolean;
  startAddItem: (parentId?: string | null) => void;
  startEditItem: (item: MenuItem) => void;
  cancelItemEditor: () => void;
  saveItem: () => void;
  removeItem: (item: MenuItem) => void;
  moveItem: (item: MenuItem, direction: -1 | 1) => void;
  saveMenu: () => void;
}

const createPage = async (id: string | null = null, user?: string) => {
  await TestBed.configureTestingModule({
    imports: [MenuFormPage],
    providers: [
      provideRouter([{ path: 'content/menus', component: MenusListPage }]),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => id } } } }
    ]
  }).compileComponents();
  if (user) {
    TestBed.inject(PermissionService).setMockUser(user);
  }
  const fixture = TestBed.createComponent(MenuFormPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as MenuFormInternals;

const fillMenu = (page: MenuFormInternals, overrides: Record<string, unknown> = {}) => {
  const values: Record<string, unknown> = {
    name: 'Test Menu',
    location: 'footer',
    description: 'Test description.',
    status: 'inactive',
    ...overrides
  };
  for (const [name, value] of Object.entries(values)) {
    page.form.controls[name].setValue(value);
  }
};

const addItem = (
  page: MenuFormInternals,
  values: { label: string; url: string; parentId?: string | null; displayOrder?: number; linkType?: 'internal' | 'external'; openInNewTab?: boolean }
) => {
  page.startAddItem(values.parentId ?? null);
  page.itemForm.controls['label'].setValue(values.label);
  page.itemForm.controls['url'].setValue(values.url);
  page.itemForm.controls['linkType'].setValue(values.linkType ?? 'internal');
  if (values.displayOrder !== undefined) {
    page.itemForm.controls['displayOrder'].setValue(values.displayOrder);
  }
  if (values.openInNewTab !== undefined) {
    page.itemForm.controls['openInNewTab'].setValue(values.openInNewTab);
  }
  page.saveItem();
};

const itemByLabel = (page: MenuFormInternals, label: string): MenuItem =>
  page.items().find(item => item.label === label)!;

describe('MenuFormPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('starts empty in create mode with required menu and item validation', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    expect(page.isEditing).toBe(false);
    expect(page.menuId).toBeNull();
    expect(page.form.invalid).toBe(true);
    expect(page.form.controls['name'].hasError('required')).toBe(true);
    expect(page.form.controls['location'].value).toBe('header');
    expect(page.form.controls['status'].value).toBe('active');
    expect(page.items()).toHaveLength(0);
    expect(page.structure()).toHaveLength(0);
    expect(page.parentOptions()).toHaveLength(0);
    expect(page.itemForm.controls['label'].hasError('required')).toBe(true);
    expect(page.itemForm.controls['url'].hasError('required')).toBe(true);
  });

  it('pre-populates an existing menu and its item tree', async () => {
    const fixture = await createPage('menu-001');
    const service = TestBed.inject(MenusService);
    const existing = service.getById('menu-001')!;
    const page = internals(fixture);

    expect(page.isEditing).toBe(true);
    expect(page.form.controls['name'].value).toBe(existing.name);
    expect(page.form.controls['location'].value).toBe(existing.location);
    expect(page.form.controls['description'].value).toBe(existing.description);
    expect(page.form.controls['status'].value).toBe(existing.status);
    expect(page.items()).toHaveLength(existing.items.length);
    expect(page.structure()).toHaveLength(existing.items.length);
    expect(page.structure()[0].label).toBe('Home');
    expect(page.parentOptions().length).toBe(existing.items.length);
  });

  it('adds a nested item with the next sibling order and opens a new tab when requested', async () => {
    const fixture = await createPage('menu-001');
    const page = internals(fixture);
    const shop = itemByLabel(page, 'Shop');

    addItem(page, { label: 'Gift Cards', url: '/collections/gift-cards', parentId: shop.id, openInNewTab: true });

    const created = itemByLabel(page, 'Gift Cards');
    expect(created.parentId).toBe(shop.id);
    expect(created.displayOrder).toBe(4);
    expect(created.openInNewTab).toBe(true);
    expect(created.status).toBe('active');
    expect(page.structure().map(item => [item.label, item.depth])).toContainEqual(['Gift Cards', 2]);
    expect(page.editingItemId()).toBeNull();
    expect(page.itemEditorOpen()).toBe(false);
  });

  it('edits an item and excludes itself and its descendants from parent options', async () => {
    const fixture = await createPage('menu-001');
    const page = internals(fixture);
    const shop = itemByLabel(page, 'Shop');

    page.startEditItem(shop);
    expect(page.editingItemId()).toBe(shop.id);
    expect(page.itemForm.controls['label'].value).toBe('Shop');
    expect(page.parentOptions().map(option => option.id)).not.toContain(shop.id);
    expect(page.parentOptions().map(option => option.id)).not.toContain('menu-001-item-03');

    page.itemForm.controls['label'].setValue('Collections');
    page.itemForm.controls['url'].setValue('/collections');
    page.itemForm.controls['parentId'].setValue('');
    page.saveItem();

    const updated = itemByLabel(page, 'Collections');
    expect(updated.id).toBe(shop.id);
    expect(updated.parentId).toBeNull();
    expect(page.items()).toHaveLength(8);
  });

  it('rejects duplicates, invalid URLs, and nesting deeper than three levels', async () => {
    const fixture = await createPage('menu-001');
    const page = internals(fixture);
    const initialCount = page.items().length;

    addItem(page, { label: 'New Arrivals', url: '/duplicate-label', parentId: 'menu-001-item-02' });
    expect(page.itemError()).toBe('duplicateItem');
    expect(page.items()).toHaveLength(initialCount);

    page.cancelItemEditor();
    page.startAddItem();
    page.itemForm.controls['label'].setValue('Broken Link');
    page.itemForm.controls['url'].setValue('collections/broken');
    page.saveItem();
    expect(page.itemForm.hasError('urlInvalid')).toBe(true);
    expect(page.itemError()).toBeNull();

    page.itemForm.controls['url'].setValue('/collections/broken');
    page.saveItem();
    expect(page.items()).toHaveLength(initialCount + 1);

    addItem(page, { label: 'Summer', url: '/collections/summer', parentId: 'menu-001-item-03' });
    const summer = itemByLabel(page, 'Summer');
    expect(page.structure().find(item => item.id === summer.id)?.depth).toBe(3);

    page.startAddItem(summer.id);
    page.itemForm.controls['label'].setValue('Too Deep');
    page.itemForm.controls['url'].setValue('/too-deep');
    page.saveItem();
    expect(page.itemError()).toBe('maxDepthError');
    expect(page.items()).toHaveLength(initialCount + 2);
  });

  it('moves items within their siblings and removes an item with its descendants', async () => {
    const fixture = await createPage('menu-001');
    const page = internals(fixture);
    const shop = itemByLabel(page, 'Shop');

    page.moveItem(shop, -1);
    expect(page.structure()[0].label).toBe('Shop');
    expect(itemByLabel(page, 'Shop').displayOrder).toBe(1);

    const collections = itemByLabel(page, 'Shop');
    page.removeItem(collections);
    expect(page.items()).toHaveLength(4);
    expect(page.items().some(item => item.parentId === collections.id)).toBe(false);
    expect(page.items().map(item => item.label)).toEqual(['Home', 'Journal', 'About', 'Contact']);
  });

  it('rejects a duplicate menu name in create mode', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    page.form.controls['name'].setValue('Main Navigation');

    expect(page.form.controls['name'].hasError('duplicateMenuName')).toBe(true);
  });

  it('allows the current menu name when editing', async () => {
    const fixture = await createPage('menu-001');
    const page = internals(fixture);

    expect(page.form.controls['name'].value).toBe('Main Navigation');
    expect(page.form.controls['name'].hasError('duplicateMenuName')).toBe(false);
  });

  it('creates a trimmed menu with items and navigates back to the list', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(MenusService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);
    const initialCount = service.menus().length;

    fillMenu(page, { name: '  Test Menu  ', description: '  Test description.  ' });
    addItem(page, { label: '  Home  ', url: '  /  ' });
    addItem(page, { label: 'Instagram', url: 'https://instagram.com/test', linkType: 'external', openInNewTab: true });

    page.saveMenu();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.menus()).toHaveLength(initialCount + 1);
    const created = service.menus().find(menu => menu.name === 'Test Menu');
    expect(created).toBeDefined();
    expect(created?.description).toBe('Test description.');
    expect(created?.location).toBe('footer');
    expect(created?.status).toBe('inactive');
    expect(created?.items).toHaveLength(2);
    expect(created?.items[0].label).toBe('Home');
    expect(created?.items[0].url).toBe('/');
    expect(created?.items[1].linkType).toBe('external');
    expect(created?.items[1].openInNewTab).toBe(true);
    expect(created?.createdAt).toBeTruthy();
    expect(notifications.current()?.message).toBe('Menu created locally.');
    expect(TestBed.inject(Router).url).toBe('/content/menus');
  });

  it('updates an existing menu, keeps its created date, and can remove items', async () => {
    const fixture = await createPage('menu-001');
    const service = TestBed.inject(MenusService);
    const notifications = TestBed.inject(NotificationService);
    const createdAt = service.getById('menu-001')!.createdAt;
    const page = internals(fixture);

    page.form.controls['name'].setValue('Main Navigation Updated');
    page.form.controls['location'].setValue('mobile');
    page.removeItem(itemByLabel(page, 'Shop'));
    page.saveMenu();
    fixture.detectChanges();
    await fixture.whenStable();

    const updated = service.getById('menu-001');
    expect(updated?.name).toBe('Main Navigation Updated');
    expect(updated?.location).toBe('mobile');
    expect(updated?.items).toHaveLength(4);
    expect(updated?.createdAt).toBe(createdAt);
    expect(notifications.current()?.message).toBe('Menu updated locally.');
    expect(TestBed.inject(Router).url).toBe('/content/menus');
  });

  it('keeps menus and new items inactive for users without Content.Publish', async () => {
    const fixture = await createPage(null, 'user-002');
    const service = TestBed.inject(MenusService);
    const page = internals(fixture);

    expect(page.form.controls['status'].disabled).toBe(true);
    expect(page.itemForm.controls['status'].disabled).toBe(true);

    fillMenu(page, { name: 'Draft Menu', status: 'active' });
    addItem(page, { label: 'Draft Item', url: '/draft' });
    page.saveMenu();
    fixture.detectChanges();
    await fixture.whenStable();

    const created = service.menus().find(menu => menu.name === 'Draft Menu');
    expect(created?.status).toBe('inactive');
    expect(created?.items[0].status).toBe('inactive');
  });

  it('redirects to the menus list when editing an unknown menu', async () => {
    const fixture = await createPage('missing-menu');
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/content/menus');
  });
});
