import type { Menu } from './menu.models';

export const MOCK_MENUS: Menu[] = [
  {
    id: 'menu-001',
    name: 'Main Navigation',
    location: 'header',
    description: 'Primary storefront navigation shown in the site header.',
    status: 'active',
    items: [
      { id: 'menu-001-item-01', label: 'Home', url: '/', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-001-item-02', label: 'Shop', url: '/collections', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-001-item-03', label: 'New Arrivals', url: '/collections/new-arrivals', linkType: 'internal', parentId: 'menu-001-item-02', displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-001-item-04', label: 'Bestsellers', url: '/collections/bestsellers', linkType: 'internal', parentId: 'menu-001-item-02', displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-001-item-05', label: 'Sale', url: '/collections/sale', linkType: 'internal', parentId: 'menu-001-item-02', displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-001-item-06', label: 'Journal', url: '/journal', linkType: 'internal', parentId: null, displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-001-item-07', label: 'About', url: '/about', linkType: 'internal', parentId: null, displayOrder: 4, status: 'active', openInNewTab: false },
      { id: 'menu-001-item-08', label: 'Contact', url: '/contact', linkType: 'internal', parentId: null, displayOrder: 5, status: 'active', openInNewTab: false }
    ],
    createdAt: '2025-11-12T09:10:00.000Z',
    updatedAt: '2026-06-04T08:35:00.000Z'
  },
  {
    id: 'menu-002',
    name: 'Footer',
    location: 'footer',
    description: 'Footer links for support, company, and legal information.',
    status: 'active',
    items: [
      { id: 'menu-002-item-01', label: 'Customer Service', url: '/help', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-002-item-02', label: 'Shipping', url: '/help/shipping', linkType: 'internal', parentId: 'menu-002-item-01', displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-002-item-03', label: 'Returns', url: '/help/returns', linkType: 'internal', parentId: 'menu-002-item-01', displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-002-item-04', label: 'FAQ', url: '/help/faq', linkType: 'internal', parentId: 'menu-002-item-01', displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-002-item-05', label: 'Company', url: '/about', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-002-item-06', label: 'Careers', url: '/careers', linkType: 'internal', parentId: 'menu-002-item-05', displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-002-item-07', label: 'Stores', url: '/stores', linkType: 'internal', parentId: 'menu-002-item-05', displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-002-item-08', label: 'Legal', url: '/legal', linkType: 'internal', parentId: null, displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-002-item-09', label: 'Privacy', url: '/privacy', linkType: 'internal', parentId: 'menu-002-item-08', displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-002-item-10', label: 'Terms', url: '/terms', linkType: 'internal', parentId: 'menu-002-item-08', displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-002-item-11', label: 'Instagram', url: 'https://instagram.com/aurora', linkType: 'external', parentId: null, displayOrder: 4, status: 'active', openInNewTab: true }
    ],
    createdAt: '2025-11-12T09:15:00.000Z',
    updatedAt: '2026-05-29T11:20:00.000Z'
  },
  {
    id: 'menu-003',
    name: 'Mobile Navigation',
    location: 'mobile',
    description: 'Compact navigation for the mobile storefront drawer.',
    status: 'active',
    items: [
      { id: 'menu-003-item-01', label: 'Home', url: '/', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-003-item-02', label: 'Shop', url: '/collections', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-003-item-03', label: 'New Arrivals', url: '/collections/new-arrivals', linkType: 'internal', parentId: 'menu-003-item-02', displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-003-item-04', label: 'Sale', url: '/collections/sale', linkType: 'internal', parentId: 'menu-003-item-02', displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-003-item-05', label: 'Account', url: '/account', linkType: 'internal', parentId: null, displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-003-item-06', label: 'Cart', url: '/cart', linkType: 'internal', parentId: null, displayOrder: 4, status: 'active', openInNewTab: false }
    ],
    createdAt: '2025-11-20T10:05:00.000Z',
    updatedAt: '2026-06-01T09:40:00.000Z'
  },
  {
    id: 'menu-004',
    name: 'Account Menu',
    location: 'sidebar',
    description: 'Signed-in customer account shortcuts.',
    status: 'active',
    items: [
      { id: 'menu-004-item-01', label: 'Profile', url: '/account', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-004-item-02', label: 'Orders', url: '/account/orders', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-004-item-03', label: 'Addresses', url: '/account/addresses', linkType: 'internal', parentId: null, displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-004-item-04', label: 'Wishlist', url: '/account/wishlist', linkType: 'internal', parentId: null, displayOrder: 4, status: 'active', openInNewTab: false },
      { id: 'menu-004-item-05', label: 'Sign out', url: '/logout', linkType: 'internal', parentId: null, displayOrder: 5, status: 'active', openInNewTab: false }
    ],
    createdAt: '2025-12-02T08:30:00.000Z',
    updatedAt: '2026-04-18T12:15:00.000Z'
  },
  {
    id: 'menu-005',
    name: 'Help Center',
    location: 'header',
    description: 'Support links shown in the header utility area.',
    status: 'active',
    items: [
      { id: 'menu-005-item-01', label: 'Help', url: '/help', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-005-item-02', label: 'Shipping', url: '/help/shipping', linkType: 'internal', parentId: 'menu-005-item-01', displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-005-item-03', label: 'Returns', url: '/help/returns', linkType: 'internal', parentId: 'menu-005-item-01', displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-005-item-04', label: 'Contact', url: '/contact', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false }
    ],
    createdAt: '2025-12-09T09:25:00.000Z',
    updatedAt: '2026-05-11T10:50:00.000Z'
  },
  {
    id: 'menu-006',
    name: 'Legal',
    location: 'footer',
    description: 'Policies and accessibility information.',
    status: 'active',
    items: [
      { id: 'menu-006-item-01', label: 'Privacy', url: '/privacy', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-006-item-02', label: 'Terms', url: '/terms', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-006-item-03', label: 'Cookies', url: '/cookies', linkType: 'internal', parentId: null, displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-006-item-04', label: 'Accessibility', url: '/accessibility', linkType: 'internal', parentId: null, displayOrder: 4, status: 'active', openInNewTab: false }
    ],
    createdAt: '2025-12-09T09:30:00.000Z',
    updatedAt: '2026-03-22T08:15:00.000Z'
  },
  {
    id: 'menu-007',
    name: 'Social Links',
    location: 'footer',
    description: 'External social profiles opened in a new tab.',
    status: 'active',
    items: [
      { id: 'menu-007-item-01', label: 'Instagram', url: 'https://instagram.com/aurora', linkType: 'external', parentId: null, displayOrder: 1, status: 'active', openInNewTab: true },
      { id: 'menu-007-item-02', label: 'Facebook', url: 'https://facebook.com/aurora', linkType: 'external', parentId: null, displayOrder: 2, status: 'active', openInNewTab: true },
      { id: 'menu-007-item-03', label: 'Pinterest', url: 'https://pinterest.com/aurora', linkType: 'external', parentId: null, displayOrder: 3, status: 'active', openInNewTab: true }
    ],
    createdAt: '2025-12-09T09:35:00.000Z',
    updatedAt: '2026-02-14T13:05:00.000Z'
  },
  {
    id: 'menu-008',
    name: 'Quick Links',
    location: 'sidebar',
    description: 'Shopping shortcuts for collection landing pages.',
    status: 'active',
    items: [
      { id: 'menu-008-item-01', label: 'New Arrivals', url: '/collections/new-arrivals', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-008-item-02', label: 'Bestsellers', url: '/collections/bestsellers', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-008-item-03', label: 'Gift Cards', url: '/gift-cards', linkType: 'internal', parentId: null, displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-008-item-04', label: 'Store Locator', url: '/stores', linkType: 'internal', parentId: null, displayOrder: 4, status: 'active', openInNewTab: false }
    ],
    createdAt: '2026-01-15T11:00:00.000Z',
    updatedAt: '2026-05-20T09:55:00.000Z'
  },
  {
    id: 'menu-009',
    name: 'Category Menu',
    location: 'header',
    description: 'Department navigation with nested category groups.',
    status: 'inactive',
    items: [
      { id: 'menu-009-item-01', label: 'Women', url: '/collections/women', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-009-item-02', label: 'Dresses', url: '/collections/women/dresses', linkType: 'internal', parentId: 'menu-009-item-01', displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-009-item-03', label: 'Tops', url: '/collections/women/tops', linkType: 'internal', parentId: 'menu-009-item-01', displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-009-item-04', label: 'Shoes', url: '/collections/women/shoes', linkType: 'internal', parentId: 'menu-009-item-01', displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-009-item-05', label: 'Men', url: '/collections/men', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-009-item-06', label: 'Shirts', url: '/collections/men/shirts', linkType: 'internal', parentId: 'menu-009-item-05', displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-009-item-07', label: 'Trousers', url: '/collections/men/trousers', linkType: 'internal', parentId: 'menu-009-item-05', displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-009-item-08', label: 'Kids', url: '/collections/kids', linkType: 'internal', parentId: null, displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-009-item-09', label: 'Back to School', url: '/collections/back-to-school', linkType: 'internal', parentId: 'menu-009-item-08', displayOrder: 1, status: 'active', openInNewTab: false }
    ],
    createdAt: '2026-02-01T10:10:00.000Z',
    updatedAt: '2026-06-02T11:30:00.000Z'
  },
  {
    id: 'menu-010',
    name: 'Support Menu',
    location: 'footer',
    description: 'Secondary support links kept for seasonal campaigns.',
    status: 'inactive',
    items: [
      { id: 'menu-010-item-01', label: 'Contact', url: '/contact', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-010-item-02', label: 'FAQ', url: '/help/faq', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-010-item-03', label: 'Track Order', url: '/tracking', linkType: 'internal', parentId: null, displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-010-item-04', label: 'WhatsApp', url: 'https://wa.me/15550101', linkType: 'external', parentId: null, displayOrder: 4, status: 'active', openInNewTab: true }
    ],
    createdAt: '2026-02-18T08:45:00.000Z',
    updatedAt: '2026-05-06T10:20:00.000Z'
  },
  {
    id: 'menu-011',
    name: 'Seasonal Menu',
    location: 'mobile',
    description: 'Temporary mobile menu used for seasonal promotions.',
    status: 'inactive',
    items: [
      { id: 'menu-011-item-01', label: 'Summer', url: '/collections/summer', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-011-item-02', label: 'Back to School', url: '/collections/back-to-school', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-011-item-03', label: 'Holiday', url: '/collections/holiday', linkType: 'internal', parentId: null, displayOrder: 3, status: 'active', openInNewTab: false }
    ],
    createdAt: '2026-03-10T09:00:00.000Z',
    updatedAt: '2026-06-03T12:40:00.000Z'
  },
  {
    id: 'menu-012',
    name: 'Brand Menu',
    location: 'sidebar',
    description: 'Brand story and company links.',
    status: 'inactive',
    items: [
      { id: 'menu-012-item-01', label: 'About', url: '/about', linkType: 'internal', parentId: null, displayOrder: 1, status: 'active', openInNewTab: false },
      { id: 'menu-012-item-02', label: 'Sustainability', url: '/sustainability', linkType: 'internal', parentId: null, displayOrder: 2, status: 'active', openInNewTab: false },
      { id: 'menu-012-item-03', label: 'Press', url: '/press', linkType: 'internal', parentId: null, displayOrder: 3, status: 'active', openInNewTab: false },
      { id: 'menu-012-item-04', label: 'Careers', url: '/careers', linkType: 'internal', parentId: null, displayOrder: 4, status: 'active', openInNewTab: false }
    ],
    createdAt: '2026-03-28T11:25:00.000Z',
    updatedAt: '2026-05-14T08:05:00.000Z'
  }
];
