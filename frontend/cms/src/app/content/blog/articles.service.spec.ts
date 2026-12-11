import { TestBed } from '@angular/core/testing';
import type { ArticleDraft } from './article.models';
import { ArticlesService } from './articles.service';

const draft = (overrides: Partial<ArticleDraft> = {}): ArticleDraft => ({
  title: 'Test Article',
  slug: 'test-article',
  excerpt: 'Test excerpt.',
  content: 'Test article content.',
  featuredImageUrl: 'https://example.com/image.jpg',
  category: 'Product Guides',
  author: 'Test Author',
  tags: ['test', 'article'],
  seoTitle: 'Test Article SEO',
  seoDescription: 'Test article SEO description.',
  status: 'draft',
  ...overrides
});

describe('ArticlesService', () => {
  let service: ArticlesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ArticlesService);
  });

  it('seeds articles with unique slugs and all statuses', () => {
    const articles = service.articles();
    expect(articles).toHaveLength(14);
    expect(new Set(articles.map(article => article.slug)).size).toBe(articles.length);
    expect(articles.some(article => article.status === 'draft')).toBe(true);
    expect(articles.some(article => article.status === 'published')).toBe(true);
    expect(articles.some(article => article.status === 'archived')).toBe(true);
    expect(articles.every(article => article.tags.length > 0)).toBe(true);
    expect(service.getById('article-001')?.title).toBe('How to Choose the Right Running Shoes');
    expect(service.getById('missing-article')).toBeUndefined();
  });

  it('detects duplicate slugs case-insensitively while ignoring the edited article', () => {
    expect(service.slugExists('how-to-choose-running-shoes')).toBe(true);
    expect(service.slugExists('  HOW-TO-CHOOSE-RUNNING-SHOES  ')).toBe(true);
    expect(service.slugExists('how-to-choose-running-shoes', 'article-001')).toBe(false);
    expect(service.slugExists('brand-new-article')).toBe(false);
  });

  it('creates a draft without a published date and rejects a duplicate slug', () => {
    const created = service.create(draft({ slug: '  brand-new-article  ' }));

    expect(created).toBeDefined();
    expect(created?.slug).toBe('brand-new-article');
    expect(created?.tags).toEqual(['test', 'article']);
    expect(created?.createdAt).toBeTruthy();
    expect(created?.updatedAt).toBe(created?.createdAt);
    expect(created?.publishedAt).toBeUndefined();
    expect(service.articles()).toHaveLength(15);
    expect(service.articles()[0].id).toBe(created?.id);

    expect(service.create(draft({ slug: 'Brand-New-Article' }))).toBeUndefined();
    expect(service.articles()).toHaveLength(15);
  });

  it('sets a published date when creating a published article', () => {
    const created = service.create(draft({ slug: 'published-article', status: 'published' }));

    expect(created?.status).toBe('published');
    expect(created?.publishedAt).toBe(created?.createdAt);
  });

  it('updates an article, preserves createdAt, and manages the published date', () => {
    const before = service.getById('article-001')!;
    const updated = service.update('article-001', draft({
      title: 'Running Shoe Guide',
      slug: 'running-shoe-guide',
      status: 'draft'
    }));

    expect(updated?.title).toBe('Running Shoe Guide');
    expect(updated?.slug).toBe('running-shoe-guide');
    expect(updated?.status).toBe('draft');
    expect(updated?.createdAt).toBe(before.createdAt);
    expect(updated?.updatedAt).not.toBe(before.updatedAt);
    expect(updated?.publishedAt).toBeUndefined();

    const published = service.update('article-001', draft({ slug: 'running-shoe-guide', status: 'published' }));
    expect(published?.publishedAt).toBeTruthy();

    const archived = service.update('article-001', draft({ slug: 'running-shoe-guide', status: 'archived' }));
    expect(archived?.publishedAt).toBe(published?.publishedAt);

    expect(service.update('article-001', draft({ slug: 'spring-2026-lookbook' }))).toBeUndefined();
    expect(service.getById('article-001')?.slug).toBe('running-shoe-guide');
  });

  it('deletes an article and reports unknown ids', () => {
    expect(service.delete('article-014')).toBe(true);
    expect(service.getById('article-014')).toBeUndefined();
    expect(service.delete('article-014')).toBe(false);
    expect(service.articles()).toHaveLength(13);
  });

  it('publishes and unpublishes an article', () => {
    const published = service.setStatus('article-008', 'published');
    expect(published?.status).toBe('published');
    expect(published?.publishedAt).toBeTruthy();

    const unpublished = service.setStatus('article-008', 'draft');
    expect(unpublished?.status).toBe('draft');
    expect(unpublished?.publishedAt).toBeUndefined();

    const archived = service.setStatus('article-008', 'archived');
    expect(archived?.status).toBe('archived');
    expect(service.setStatus('missing-article', 'draft')).toBeUndefined();
  });
});
