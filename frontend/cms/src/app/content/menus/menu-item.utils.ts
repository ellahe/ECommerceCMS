import { MENU_MAX_DEPTH, type MenuItem, type MenuItemLinkType, type MenuStatus } from './menu.models';

export interface MenuItemNode extends MenuItem {
  depth: number;
  children: MenuItemNode[];
}

export type MenuItemValidationError =
  | 'labelRequired'
  | 'urlRequired'
  | 'urlInvalid'
  | 'duplicateItem'
  | 'maxDepthError'
  | 'orderInvalid'
  | null;

export interface MenuItemInput {
  label: string;
  url: string;
  linkType: MenuItemLinkType;
  parentId: string | null;
  displayOrder: number;
  status: MenuStatus;
  openInNewTab: boolean;
}

const compareItems = (left: MenuItem, right: MenuItem): number =>
  left.displayOrder - right.displayOrder || left.label.localeCompare(right.label);

export const getSiblingItems = (items: MenuItem[], parentId: string | null): MenuItem[] =>
  items.filter(item => item.parentId === parentId).sort(compareItems);

export const buildMenuTree = (items: MenuItem[]): MenuItemNode[] => {
  const knownIds = new Set(items.map(item => item.id));
  const build = (parentId: string | null, depth: number, seen: ReadonlySet<string>): MenuItemNode[] =>
    items
      .filter(item => (parentId === null
        ? item.parentId === null || (item.parentId !== null && !knownIds.has(item.parentId))
        : item.parentId === parentId))
      .sort(compareItems)
      .filter(item => !seen.has(item.id))
      .map(item => {
        const nextSeen = new Set(seen).add(item.id);
        return { ...item, depth, children: build(item.id, depth + 1, nextSeen) };
      });
  return build(null, 1, new Set<string>());
};

export const flattenMenuTree = (items: MenuItem[]): MenuItemNode[] => {
  const flattened: MenuItemNode[] = [];
  const visit = (nodes: MenuItemNode[]): void => {
    for (const node of nodes) {
      flattened.push(node);
      visit(node.children);
    }
  };
  visit(buildMenuTree(items));
  return flattened;
};

export const getItemDepth = (items: MenuItem[], itemId: string): number => {
  const byId = new Map(items.map(item => [item.id, item]));
  const seen = new Set<string>();
  let current = byId.get(itemId);
  let depth = 0;
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    depth += 1;
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return depth;
};

export const getDescendantIds = (items: MenuItem[], itemId: string): Set<string> => {
  const descendants = new Set<string>();
  let changed = true;
  while (changed) {
    changed = false;
    for (const item of items) {
      if (item.parentId && (item.parentId === itemId || descendants.has(item.parentId)) && !descendants.has(item.id)) {
        descendants.add(item.id);
        changed = true;
      }
    }
  }
  return descendants;
};

export const canUseParent = (items: MenuItem[], itemId: string | null, parentId: string | null): boolean => {
  if (!parentId) {
    return true;
  }
  if (parentId === itemId || !items.some(item => item.id === parentId)) {
    return false;
  }
  if (itemId && getDescendantIds(items, itemId).has(parentId)) {
    return false;
  }
  return getItemDepth(items, parentId) < MENU_MAX_DEPTH;
};

export const nextMenuItemOrder = (items: MenuItem[], parentId: string | null): number => {
  const siblings = getSiblingItems(items, parentId);
  return siblings.length ? Math.max(...siblings.map(item => item.displayOrder)) + 1 : 1;
};

export const canMoveMenuItem = (items: MenuItem[], itemId: string, direction: -1 | 1): boolean => {
  const item = items.find(candidate => candidate.id === itemId);
  if (!item) {
    return false;
  }
  const siblings = getSiblingItems(items, item.parentId);
  const index = siblings.findIndex(sibling => sibling.id === itemId);
  const target = index + direction;
  return index >= 0 && target >= 0 && target < siblings.length;
};

export const moveMenuItem = (items: MenuItem[], itemId: string, direction: -1 | 1): MenuItem[] => {
  const item = items.find(candidate => candidate.id === itemId);
  if (!item) {
    return items;
  }
  const siblings = getSiblingItems(items, item.parentId);
  const index = siblings.findIndex(sibling => sibling.id === itemId);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= siblings.length) {
    return items;
  }
  const reordered = [...siblings];
  const [moved] = reordered.splice(index, 1);
  reordered.splice(target, 0, moved);
  const orderById = new Map(reordered.map((sibling, position) => [sibling.id, position + 1]));
  return items.map(candidate => candidate.parentId === item.parentId
    ? { ...candidate, displayOrder: orderById.get(candidate.id) ?? candidate.displayOrder }
    : candidate);
};

export const validateMenuItem = (
  items: MenuItem[],
  input: MenuItemInput,
  editingId: string | null = null
): MenuItemValidationError => {
  const label = input.label.trim();
  if (!label) {
    return 'labelRequired';
  }
  const url = input.url.trim();
  if (!url) {
    return 'urlRequired';
  }
  const validUrl = input.linkType === 'internal'
    ? /^\/\S*$/.test(url)
    : /^https?:\/\/\S+$/i.test(url);
  if (!validUrl) {
    return 'urlInvalid';
  }
  if (!canUseParent(items, editingId, input.parentId)) {
    return 'maxDepthError';
  }
  const duplicate = items.some(item =>
    item.id !== editingId &&
    item.parentId === input.parentId &&
    (item.label.trim().toLocaleLowerCase() === label.toLocaleLowerCase() ||
      item.url.trim().toLocaleLowerCase() === url.toLocaleLowerCase())
  );
  if (duplicate) {
    return 'duplicateItem';
  }
  if (!Number.isFinite(input.displayOrder) || input.displayOrder < 0) {
    return 'orderInvalid';
  }
  return null;
};
