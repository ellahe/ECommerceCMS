export type MenuStatus = 'active' | 'inactive';
export type MenuStatusFilter = 'all' | MenuStatus;
export type MenuLocation = 'header' | 'footer' | 'mobile' | 'sidebar';
export type MenuItemLinkType = 'internal' | 'external';

export const MENU_LOCATIONS: readonly MenuLocation[] = ['header', 'footer', 'mobile', 'sidebar'];
export const MENU_STATUSES: readonly MenuStatus[] = ['active', 'inactive'];
export const MENU_MAX_DEPTH = 3;

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  linkType: MenuItemLinkType;
  parentId: string | null;
  displayOrder: number;
  status: MenuStatus;
  openInNewTab: boolean;
}

export interface Menu {
  id: string;
  name: string;
  location: MenuLocation;
  description: string;
  status: MenuStatus;
  items: MenuItem[];
  createdAt: string;
  updatedAt: string;
}

export type MenuItemDraft = Omit<MenuItem, 'id'>;

export type MenuDraft = Pick<Menu, 'name' | 'location' | 'description' | 'status' | 'items'>;
