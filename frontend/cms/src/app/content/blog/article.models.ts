export type ArticleStatus = 'draft' | 'published' | 'archived';
export type ArticleStatusFilter = 'all' | ArticleStatus;

export const ARTICLE_STATUSES: readonly ArticleStatus[] = ['draft', 'published', 'archived'];

export const ARTICLE_CATEGORIES = [
  'Product Guides',
  'Company News',
  'Style Tips',
  'Sustainability',
  'Interviews'
] as const;

export type ArticleCategory = typeof ARTICLE_CATEGORIES[number];

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImageUrl: string;
  category: ArticleCategory;
  author: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  status: ArticleStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export type ArticleDraft = Pick<
  Article,
  'title' | 'slug' | 'excerpt' | 'content' | 'featuredImageUrl' | 'category' | 'author' | 'tags' | 'seoTitle' | 'seoDescription' | 'status'
>;
