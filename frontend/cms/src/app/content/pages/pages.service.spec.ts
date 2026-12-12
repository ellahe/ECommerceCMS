import { TestBed } from '@angular/core/testing';
import type { PageDraft } from './page.models';
import { PagesService } from './pages.service';

const draft = (overrides: Partial<PageDraft> = {}): PageDraft => ({
  title: 'Test Page',
  slug: 'test-page',
  content: 'Test page content.',
  excerpt: 'Test excerpt.',
  status: 'draft',
  seoTitle: 'Test Page SEO',
  seoDescription: 'Test page SEO description.',
  ...overrides
});

describe('PagesService', () => {
  let service: PagesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PagesService);
  });

  it('seeds pages with unique slugs and both statuses', () => {
    const pages = service.pages();
    expect(pages).toHaveLength(12);
    expect(new Set(pages.map(page => page.slug)).size).toBe(pages.length);
    expect(pages.some(page => page.status === 'draft')).toBe(true);
    expect(pages.some(page => page.status === 'published')).toBe(true);
    expect(service.getById('page-001')?.title).toBe('About Us');
    expect(service.getById('missing-page')).toBeUndefined();
  });

  it('detects duplicate slugs case-insensitively while ignoring the edited page', () => {
    expect(service.slugExists('about-us')).toBe(true);
    expect(service.slugExists('  ABOUT-US  ')).toBe(true);
    expect(service.slugExists('about-us', 'page-001')).toBe(false);
    expect(service.slugExists('new-page')).toBe(false);
  });

  it('creates a page with timestamps and rejects a duplicate slug', () => {
    const created = service.create(draft({ slug: '  new-page  ' }));

    expect(created).toBeDefined();
    expect(created?.id).toBeTruthy();
    expect(created?.slug).toBe('new-page');
    expect(created?.createdAt).toBeTruthy();
    expect(created?.updatedAt).toBe(created?.createdAt);
    expect(service.pages()).toHaveLength(13);
    expect(service.pages()[0].id).toBe(created?.id);

    expect(service.create(draft({ slug: 'New-Page' }))).toBeUndefined();
    expect(service.pages()).toHaveLength(13);
  });

  it('updates a page, preserves createdAt, and rejects a taken slug', () => {
    const before = service.getById('page-001')!;
    const updated = service.update('page-001', draft({
      title: 'About Aurora',
      slug: 'about-aurora',
      status: 'published'
    }));

    expect(updated?.title).toBe('About Aurora');
    expect(updated?.slug).toBe('about-aurora');
    expect(updated?.createdAt).toBe(before.createdAt);
    expect(updated?.updatedAt).not.toBe(before.updatedAt);
    expect(service.update('page-001', draft({ slug: 'contact-us' }))).toBeUndefined();
    expect(service.getById('page-001')?.slug).toBe('about-aurora');
  });

  it('deletes a page and reports unknown ids', () => {
    expect(service.delete('page-012')).toBe(true);
    expect(service.getById('page-012')).toBeUndefined();
    expect(service.delete('page-012')).toBe(false);
    expect(service.pages()).toHaveLength(11);
  });

  it('publishes and unpublishes a page', () => {
    const published = service.setStatus('page-007', 'published');
    expect(published?.status).toBe('published');
    expect(service.getById('page-007')?.status).toBe('published');

    const unpublished = service.setStatus('page-007', 'draft');
    expect(unpublished?.status).toBe('draft');
    expect(service.setStatus('missing-page', 'draft')).toBeUndefined();
  });
});
