import type { CmsPage } from './page.models';

export const MOCK_PAGES: CmsPage[] = [
  {
    id: 'page-001',
    title: 'About Us',
    slug: 'about-us',
    content: 'Learn who we are, how the store started, and what we care about.',
    excerpt: 'Our story, mission, and the people behind the store.',
    status: 'published',
    seoTitle: 'About Us | Aurora Store',
    seoDescription: 'Discover the story and mission behind Aurora Store.',
    createdAt: '2025-11-02T09:15:00.000Z',
    updatedAt: '2026-01-18T10:40:00.000Z'
  },
  {
    id: 'page-002',
    title: 'Contact Us',
    slug: 'contact-us',
    content: 'Reach our support team by email, phone, or the contact form.',
    excerpt: 'Ways to get in touch with our customer care team.',
    status: 'published',
    seoTitle: 'Contact Us | Aurora Store',
    seoDescription: 'Contact Aurora Store support for help with orders and products.',
    createdAt: '2025-11-03T11:20:00.000Z',
    updatedAt: '2026-02-04T08:05:00.000Z'
  },
  {
    id: 'page-003',
    title: 'Shipping & Returns',
    slug: 'shipping-and-returns',
    content: 'Review delivery windows, shipping costs, and the return policy.',
    excerpt: 'Delivery timelines and how to return an item.',
    status: 'published',
    seoTitle: 'Shipping & Returns | Aurora Store',
    seoDescription: 'Shipping options, delivery estimates, and return instructions.',
    createdAt: '2025-11-05T13:35:00.000Z',
    updatedAt: '2026-03-11T14:25:00.000Z'
  },
  {
    id: 'page-004',
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    content: 'Understand what data we collect and how it is used and protected.',
    excerpt: 'How customer data is collected, used, and protected.',
    status: 'published',
    seoTitle: 'Privacy Policy | Aurora Store',
    seoDescription: 'Read how Aurora Store handles customer data and privacy.',
    createdAt: '2025-11-08T07:50:00.000Z',
    updatedAt: '2026-03-11T14:30:00.000Z'
  },
  {
    id: 'page-005',
    title: 'Terms & Conditions',
    slug: 'terms-and-conditions',
    content: 'The terms that apply when browsing the store and placing orders.',
    excerpt: 'Store terms, order rules, and customer responsibilities.',
    status: 'published',
    seoTitle: 'Terms & Conditions | Aurora Store',
    seoDescription: 'Read the terms and conditions for shopping at Aurora Store.',
    createdAt: '2025-11-08T08:10:00.000Z',
    updatedAt: '2026-03-11T14:32:00.000Z'
  },
  {
    id: 'page-006',
    title: 'Frequently Asked Questions',
    slug: 'faq',
    content: 'Short answers to the most common questions about orders and delivery.',
    excerpt: 'Answers to common questions about shopping with us.',
    status: 'published',
    seoTitle: 'FAQ | Aurora Store',
    seoDescription: 'Find answers to frequently asked questions about orders and delivery.',
    createdAt: '2025-11-12T15:45:00.000Z',
    updatedAt: '2026-04-02T09:15:00.000Z'
  },
  {
    id: 'page-007',
    title: 'Our Story',
    slug: 'our-story',
    content: 'A draft retrospective on the early days of the store.',
    excerpt: 'An upcoming feature about how the store began.',
    status: 'draft',
    seoTitle: 'Our Story | Aurora Store',
    seoDescription: 'A look back at the early days of Aurora Store.',
    createdAt: '2025-12-01T10:00:00.000Z',
    updatedAt: '2026-05-14T11:20:00.000Z'
  },
  {
    id: 'page-008',
    title: 'Careers',
    slug: 'careers',
    content: 'Draft listing of open roles and the application process.',
    excerpt: 'Join the team. Open roles and how to apply.',
    status: 'draft',
    seoTitle: 'Careers | Aurora Store',
    seoDescription: 'Explore open roles at Aurora Store and apply today.',
    createdAt: '2025-12-09T12:30:00.000Z',
    updatedAt: '2026-05-28T13:10:00.000Z'
  },
  {
    id: 'page-009',
    title: 'Wholesale Inquiry',
    slug: 'wholesale-inquiry',
    content: 'Draft guidance for retailers interested in bulk orders.',
    excerpt: 'Bulk ordering information for retail partners.',
    status: 'draft',
    seoTitle: 'Wholesale Inquiry | Aurora Store',
    seoDescription: 'Learn about wholesale and bulk ordering with Aurora Store.',
    createdAt: '2026-01-06T09:05:00.000Z',
    updatedAt: '2026-06-11T10:45:00.000Z'
  },
  {
    id: 'page-010',
    title: 'Size Guide',
    slug: 'size-guide',
    content: 'Measurement charts and fitting tips for every product category.',
    excerpt: 'Find the right size with our measurement charts.',
    status: 'published',
    seoTitle: 'Size Guide | Aurora Store',
    seoDescription: 'Measurement charts and fitting advice for Aurora Store products.',
    createdAt: '2026-01-20T08:25:00.000Z',
    updatedAt: '2026-06-19T16:00:00.000Z'
  },
  {
    id: 'page-011',
    title: 'Track Your Order',
    slug: 'track-your-order',
    content: 'Draft instructions for customers checking shipment progress.',
    excerpt: 'How to follow your parcel from dispatch to delivery.',
    status: 'draft',
    seoTitle: 'Track Your Order | Aurora Store',
    seoDescription: 'Follow your Aurora Store order from dispatch to delivery.',
    createdAt: '2026-02-02T14:10:00.000Z',
    updatedAt: '2026-07-01T09:30:00.000Z'
  },
  {
    id: 'page-012',
    title: 'Sustainability',
    slug: 'sustainability',
    content: 'Draft overview of packaging, sourcing, and waste reduction efforts.',
    excerpt: 'Our approach to more sustainable packaging and sourcing.',
    status: 'draft',
    seoTitle: 'Sustainability | Aurora Store',
    seoDescription: 'Read about sustainability commitments at Aurora Store.',
    createdAt: '2026-02-17T11:40:00.000Z',
    updatedAt: '2026-07-09T12:05:00.000Z'
  }
];
