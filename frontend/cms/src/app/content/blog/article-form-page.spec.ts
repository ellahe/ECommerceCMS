import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import { ArticleFormPage } from './article-form-page';
import { ArticlesListPage } from './articles-list-page';
import { ArticlesService } from './articles.service';

interface ArticleFormInternals {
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
  isEditing: boolean;
  articleId: string | null;
  saveArticle: () => void;
}

const createPage = async (id: string | null = null, user?: string) => {
  await TestBed.configureTestingModule({
    imports: [ArticleFormPage],
    providers: [
      provideRouter([{ path: 'content/blog', component: ArticlesListPage }]),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => id } } } }
    ]
  }).compileComponents();
  if (user) {
    TestBed.inject(PermissionService).setMockUser(user);
  }
  const fixture = TestBed.createComponent(ArticleFormPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as ArticleFormInternals;

const fillRequired = (page: ArticleFormInternals, overrides: Record<string, unknown> = {}) => {
  const values: Record<string, unknown> = {
    title: 'Test Article',
    slug: 'test-article',
    content: 'Test article content.',
    category: 'Product Guides',
    author: 'Test Author',
    ...overrides
  };
  for (const [name, value] of Object.entries(values)) {
    page.form.controls[name].setValue(value);
  }
};

describe('ArticleFormPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('starts with required fields invalid in create mode', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    expect(page.isEditing).toBe(false);
    expect(page.articleId).toBeNull();
    expect(page.form.invalid).toBe(true);
    expect(page.form.controls['title'].hasError('required')).toBe(true);
    expect(page.form.controls['slug'].hasError('required')).toBe(true);
    expect(page.form.controls['content'].hasError('required')).toBe(true);
    expect(page.form.controls['category'].hasError('required')).toBe(true);
    expect(page.form.controls['author'].hasError('required')).toBe(true);
    expect(page.form.controls['status'].value).toBe('draft');
  });

  it('rejects duplicate slugs with trimmed, case-insensitive comparison', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    fillRequired(page, { title: 'Another Lookbook', slug: '  Spring-2026-Lookbook  ' });

    expect(page.form.controls['slug'].hasError('slugTaken')).toBe(true);
    expect(page.form.invalid).toBe(true);
  });

  it('rejects invalid slugs and featured image URLs', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    fillRequired(page, { slug: 'Spring 2026!' });
    expect(page.form.controls['slug'].hasError('pattern')).toBe(true);

    fillRequired(page, { featuredImageUrl: 'not-a-url' });
    expect(page.form.controls['featuredImageUrl'].hasError('imageUrl')).toBe(true);
    expect(page.form.invalid).toBe(true);

    page.form.controls['featuredImageUrl'].setValue('https://example.com/valid.jpg');
    expect(page.form.controls['featuredImageUrl'].hasError('imageUrl')).toBe(false);
  });

  it('creates an article, trims values, parses tags, and navigates back to the list', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ArticlesService);
    const notifications = TestBed.inject(NotificationService);
    const initialCount = service.articles().length;
    const page = internals(fixture);

    fillRequired(page, {
      title: '  Test Article  ',
      slug: '  test-article  ',
      content: '  Test article content.  ',
      excerpt: '  Test excerpt.  ',
      featuredImageUrl: '  https://example.com/test.jpg  ',
      category: 'Style Tips',
      author: '  Test Author  ',
      tags: ' style, spring , style, ',
      seoTitle: '  Test SEO  ',
      seoDescription: '  Test SEO description.  ',
      status: 'published'
    });

    page.saveArticle();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.articles()).toHaveLength(initialCount + 1);
    const created = service.articles().find(article => article.slug === 'test-article');
    expect(created).toBeDefined();
    expect(created?.title).toBe('Test Article');
    expect(created?.content).toBe('Test article content.');
    expect(created?.excerpt).toBe('Test excerpt.');
    expect(created?.featuredImageUrl).toBe('https://example.com/test.jpg');
    expect(created?.category).toBe('Style Tips');
    expect(created?.author).toBe('Test Author');
    expect(created?.tags).toEqual(['style', 'spring']);
    expect(created?.seoTitle).toBe('Test SEO');
    expect(created?.seoDescription).toBe('Test SEO description.');
    expect(created?.status).toBe('published');
    expect(created?.publishedAt).toBeTruthy();
    expect(notifications.current()?.message).toBe('Article created locally.');
    expect(TestBed.inject(Router).url).toBe('/content/blog');
  });

  it('pre-populates the form when editing an existing article', async () => {
    const fixture = await createPage('article-001');
    const service = TestBed.inject(ArticlesService);
    const existing = service.getById('article-001')!;
    const page = internals(fixture);

    expect(page.isEditing).toBe(true);
    expect(page.form.controls['title'].value).toBe(existing.title);
    expect(page.form.controls['slug'].value).toBe(existing.slug);
    expect(page.form.controls['excerpt'].value).toBe(existing.excerpt);
    expect(page.form.controls['content'].value).toBe(existing.content);
    expect(page.form.controls['featuredImageUrl'].value).toBe(existing.featuredImageUrl);
    expect(page.form.controls['category'].value).toBe(existing.category);
    expect(page.form.controls['author'].value).toBe(existing.author);
    expect(page.form.controls['tags'].value).toBe(existing.tags.join(', '));
    expect(page.form.controls['seoTitle'].value).toBe(existing.seoTitle);
    expect(page.form.controls['seoDescription'].value).toBe(existing.seoDescription);
    expect(page.form.controls['status'].value).toBe(existing.status);
  });

  it('updates an existing article, keeps created date and published date', async () => {
    const fixture = await createPage('article-001');
    const service = TestBed.inject(ArticlesService);
    const notifications = TestBed.inject(NotificationService);
    const before = service.getById('article-001')!;
    const page = internals(fixture);

    page.form.controls['title'].setValue('Running Shoe Guide');
    page.form.controls['slug'].setValue('running-shoe-guide');
    page.form.controls['tags'].setValue('running, guide');
    page.form.controls['status'].setValue('archived');

    page.saveArticle();
    fixture.detectChanges();
    await fixture.whenStable();

    const updated = service.getById('article-001');
    expect(updated?.title).toBe('Running Shoe Guide');
    expect(updated?.slug).toBe('running-shoe-guide');
    expect(updated?.tags).toEqual(['running', 'guide']);
    expect(updated?.status).toBe('archived');
    expect(updated?.createdAt).toBe(before.createdAt);
    expect(updated?.publishedAt).toBe(before.publishedAt);
    expect(notifications.current()?.message).toBe('Article updated locally.');
    expect(TestBed.inject(Router).url).toBe('/content/blog');
  });

  it('keeps new articles in draft for users without Content.Publish', async () => {
    const fixture = await createPage(null, 'user-002');
    const service = TestBed.inject(ArticlesService);
    const page = internals(fixture);

    expect(page.form.controls['status'].disabled).toBe(true);

    fillRequired(page, { status: 'published' });
    page.saveArticle();
    fixture.detectChanges();
    await fixture.whenStable();

    const created = service.articles().find(article => article.slug === 'test-article');
    expect(created?.status).toBe('draft');
    expect(created?.publishedAt).toBeUndefined();
  });

  it('redirects to the article list when editing an unknown article', async () => {
    const fixture = await createPage('missing-article');
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/content/blog');
  });
});
