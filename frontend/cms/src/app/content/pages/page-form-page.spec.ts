import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import { PageFormPage } from './page-form-page';
import { PagesListPage } from './pages-list-page';
import { PagesService } from './pages.service';

interface PageFormInternals {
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
  pageId: string | null;
  savePage: () => void;
}

const createPage = async (id: string | null = null, user?: string) => {
  await TestBed.configureTestingModule({
    imports: [PageFormPage],
    providers: [
      provideRouter([{ path: 'content/pages', component: PagesListPage }]),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => id } } } }
    ]
  }).compileComponents();
  if (user) {
    TestBed.inject(PermissionService).setMockUser(user);
  }
  const fixture = TestBed.createComponent(PageFormPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as PageFormInternals;

const fillRequired = (page: PageFormInternals, overrides: Record<string, unknown> = {}) => {
  const values: Record<string, unknown> = {
    title: 'Test Page',
    slug: 'test-page',
    content: 'Test page content.',
    ...overrides
  };
  for (const [name, value] of Object.entries(values)) {
    page.form.controls[name].setValue(value);
  }
};

describe('PageFormPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('starts with required title, slug, and content invalid in create mode', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    expect(page.isEditing).toBe(false);
    expect(page.pageId).toBeNull();
    expect(page.form.invalid).toBe(true);
    expect(page.form.controls['title'].hasError('required')).toBe(true);
    expect(page.form.controls['slug'].hasError('required')).toBe(true);
    expect(page.form.controls['content'].hasError('required')).toBe(true);
    expect(page.form.controls['status'].value).toBe('draft');
  });

  it('rejects duplicate slugs with trimmed, case-insensitive comparison', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    fillRequired(page, { title: 'Another About', slug: '  About-Us  ' });

    expect(page.form.controls['slug'].hasError('slugTaken')).toBe(true);
    expect(page.form.invalid).toBe(true);
  });

  it('rejects slugs with invalid characters', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    fillRequired(page, { slug: 'About Us!' });

    expect(page.form.controls['slug'].hasError('pattern')).toBe(true);
    expect(page.form.invalid).toBe(true);
  });

  it('creates a page, trims values, and navigates back to the list', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(PagesService);
    const notifications = TestBed.inject(NotificationService);
    const initialCount = service.pages().length;
    const page = internals(fixture);

    fillRequired(page, {
      title: '  Test Page  ',
      slug: '  test-page  ',
      content: '  Test page content.  ',
      excerpt: '  Test excerpt.  ',
      status: 'published',
      seoTitle: '  Test SEO  ',
      seoDescription: '  Test SEO description.  '
    });

    page.savePage();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(service.pages()).toHaveLength(initialCount + 1);
    const created = service.pages().find(entry => entry.slug === 'test-page');
    expect(created).toBeDefined();
    expect(created?.title).toBe('Test Page');
    expect(created?.content).toBe('Test page content.');
    expect(created?.excerpt).toBe('Test excerpt.');
    expect(created?.status).toBe('published');
    expect(created?.seoTitle).toBe('Test SEO');
    expect(created?.seoDescription).toBe('Test SEO description.');
    expect(created?.createdAt).toBeTruthy();
    expect(notifications.current()?.message).toBe('Page created locally.');
    expect(TestBed.inject(Router).url).toBe('/content/pages');
  });

  it('pre-populates the form when editing an existing page', async () => {
    const fixture = await createPage('page-001');
    const service = TestBed.inject(PagesService);
    const existing = service.getById('page-001')!;
    const page = internals(fixture);

    expect(page.isEditing).toBe(true);
    expect(page.form.controls['title'].value).toBe(existing.title);
    expect(page.form.controls['slug'].value).toBe(existing.slug);
    expect(page.form.controls['content'].value).toBe(existing.content);
    expect(page.form.controls['excerpt'].value).toBe(existing.excerpt);
    expect(page.form.controls['status'].value).toBe(existing.status);
    expect(page.form.controls['seoTitle'].value).toBe(existing.seoTitle);
    expect(page.form.controls['seoDescription'].value).toBe(existing.seoDescription);
  });

  it('updates an existing page and keeps its created date', async () => {
    const fixture = await createPage('page-001');
    const service = TestBed.inject(PagesService);
    const notifications = TestBed.inject(NotificationService);
    const createdAt = service.getById('page-001')!.createdAt;
    const page = internals(fixture);

    page.form.controls['title'].setValue('About Aurora Store');
    page.form.controls['slug'].setValue('about-aurora-store');
    page.form.controls['status'].setValue('draft');

    page.savePage();
    fixture.detectChanges();
    await fixture.whenStable();

    const updated = service.getById('page-001');
    expect(updated?.title).toBe('About Aurora Store');
    expect(updated?.slug).toBe('about-aurora-store');
    expect(updated?.status).toBe('draft');
    expect(updated?.createdAt).toBe(createdAt);
    expect(notifications.current()?.message).toBe('Page updated locally.');
    expect(TestBed.inject(Router).url).toBe('/content/pages');
  });

  it('keeps pages in draft for users without Content.Publish', async () => {
    const fixture = await createPage(null, 'user-002');
    const service = TestBed.inject(PagesService);
    const page = internals(fixture);

    expect(page.form.controls['status'].disabled).toBe(true);

    fillRequired(page, { status: 'published' });
    page.savePage();
    fixture.detectChanges();
    await fixture.whenStable();

    const created = service.pages().find(entry => entry.slug === 'test-page');
    expect(created?.status).toBe('draft');
  });

  it('redirects to the pages list when editing an unknown page', async () => {
    const fixture = await createPage('missing-page');
    await fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/content/pages');
  });
});
