import type { MenuItem } from './menu.models';
import {
  buildMenuTree,
  canMoveMenuItem,
  canUseParent,
  flattenMenuTree,
  getDescendantIds,
  getItemDepth,
  moveMenuItem,
  nextMenuItemOrder,
  validateMenuItem,
  type MenuItemInput
} from './menu-item.utils';

const item = (overrides: Partial<MenuItem> & Pick<MenuItem, 'id' | 'label' | 'url' | 'displayOrder'>): MenuItem => ({
  linkType: 'internal',
  parentId: null,
  status: 'active',
  openInNewTab: false,
  ...overrides
});

const sample = (): MenuItem[] => [
  item({ id: 'a', label: 'Shop', url: '/collections', displayOrder: 1 }),
  item({ id: 'b', label: 'Journal', url: '/journal', displayOrder: 2 }),
  item({ id: 'a1', label: 'New Arrivals', url: '/collections/new', displayOrder: 1, parentId: 'a' }),
  item({ id: 'a2', label: 'Sale', url: '/collections/sale', displayOrder: 2, parentId: 'a' }),
  item({ id: 'a1a', label: 'Summer', url: '/collections/summer', displayOrder: 1, parentId: 'a1' })
];

const input = (overrides: Partial<MenuItemInput> = {}): MenuItemInput => ({
  label: 'Test Item',
  url: '/test',
  linkType: 'internal',
  parentId: null,
  displayOrder: 1,
  status: 'active',
  openInNewTab: false,
  ...overrides
});

describe('menu item utilities', () => {
  it('builds a nested tree and flattens it in display order with depths', () => {
    const tree = buildMenuTree(sample());

    expect(tree.map(node => node.id)).toEqual(['a', 'b']);
    expect(tree[0].children.map(node => node.id)).toEqual(['a1', 'a2']);
    expect(tree[0].children[0].children.map(node => node.id)).toEqual(['a1a']);

    const flat = flattenMenuTree(sample());
    expect(flat.map(node => [node.id, node.depth])).toEqual([
      ['a', 1],
      ['a1', 2],
      ['a1a', 3],
      ['a2', 2],
      ['b', 1]
    ]);
  });

  it('treats items with missing parents as top level without dropping them', () => {
    const items = [item({ id: 'orphan', label: 'Orphan', url: '/orphan', displayOrder: 1, parentId: 'missing' })];
    expect(flattenMenuTree(items).map(node => [node.id, node.depth])).toEqual([['orphan', 1]]);
  });

  it('computes item depth and descendants', () => {
    const items = sample();

    expect(getItemDepth(items, 'a')).toBe(1);
    expect(getItemDepth(items, 'a1')).toBe(2);
    expect(getItemDepth(items, 'a1a')).toBe(3);
    expect(getDescendantIds(items, 'a')).toEqual(new Set(['a1', 'a2', 'a1a']));
    expect(getDescendantIds(items, 'a1')).toEqual(new Set(['a1a']));
    expect(getDescendantIds(items, 'b')).toEqual(new Set());
  });

  it('prevents self, descendant, missing, and too-deep parents', () => {
    const items = sample();

    expect(canUseParent(items, 'a', null)).toBe(true);
    expect(canUseParent(items, 'a', 'b')).toBe(true);
    expect(canUseParent(items, 'a', 'a1a')).toBe(false);
    expect(canUseParent(items, 'a', 'a')).toBe(false);
    expect(canUseParent(items, 'a', 'missing')).toBe(false);
    expect(canUseParent(items, null, 'a1a')).toBe(false);
    expect(canUseParent(items, null, 'a1')).toBe(true);
  });

  it('suggests the next display order within the selected parent', () => {
    const items = sample();

    expect(nextMenuItemOrder(items, null)).toBe(3);
    expect(nextMenuItemOrder(items, 'a')).toBe(3);
    expect(nextMenuItemOrder(items, 'a1')).toBe(2);
    expect(nextMenuItemOrder(items, 'b')).toBe(1);
  });

  it('moves sibling items within their parent and respects boundaries', () => {
    const items = sample();

    expect(canMoveMenuItem(items, 'a1', -1)).toBe(false);
    expect(canMoveMenuItem(items, 'a1', 1)).toBe(true);
    expect(canMoveMenuItem(items, 'a2', 1)).toBe(false);

    const moved = moveMenuItem(items, 'a1', 1);
    const a1 = moved.find(candidate => candidate.id === 'a1')!;
    const a2 = moved.find(candidate => candidate.id === 'a2')!;
    expect(a1.displayOrder).toBe(2);
    expect(a2.displayOrder).toBe(1);
    expect(moved.find(candidate => candidate.id === 'b')).toEqual(items.find(candidate => candidate.id === 'b'));

    expect(moveMenuItem(items, 'a1', -1)).toBe(items);
    expect(moveMenuItem(items, 'missing', 1)).toBe(items);
  });

  it('validates labels, URLs, duplicates, parents, and order', () => {
    const items = sample();

    expect(validateMenuItem(items, input({ label: '   ' }))).toBe('labelRequired');
    expect(validateMenuItem(items, input({ url: '   ' }))).toBe('urlRequired');
    expect(validateMenuItem(items, input({ url: 'collections/new' }))).toBe('urlInvalid');
    expect(validateMenuItem(items, input({ url: ' /collections/new ' }))).toBeNull();
    expect(validateMenuItem(items, input({ label: 'New Arrivals', url: '/new', parentId: 'a' }))).toBe('duplicateItem');
    expect(validateMenuItem(items, input({ label: 'Unique', url: '/collections/new', parentId: 'a' }))).toBe('duplicateItem');
    expect(validateMenuItem(items, input({ label: 'New Arrivals', url: '/new', parentId: 'a' }), 'a1')).toBeNull();
    expect(validateMenuItem(items, input({ linkType: 'external', url: 'https://example.com' }))).toBeNull();
    expect(validateMenuItem(items, input({ linkType: 'external', url: 'ftp://example.com' }))).toBe('urlInvalid');
    expect(validateMenuItem(items, input({ parentId: 'a1a' }))).toBe('maxDepthError');
    expect(validateMenuItem(items, input({ displayOrder: -1 }))).toBe('orderInvalid');
    expect(validateMenuItem(items, input({ parentId: 'b' }))).toBeNull();
  });
});
