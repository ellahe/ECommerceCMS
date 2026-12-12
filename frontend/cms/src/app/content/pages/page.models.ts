export type PageStatus = 'draft' | 'published';
export type PageStatusFilter = 'all' | PageStatus;

export const PAGE_STATUSES: readonly PageStatus[] = ['draft', 'published'];

export interface CmsPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  status: PageStatus;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
}

export type PageDraft = Pick<
  CmsPage,
  'title' | 'slug' | 'content' | 'excerpt' | 'status' | 'seoTitle' | 'seoDescription'
>;
