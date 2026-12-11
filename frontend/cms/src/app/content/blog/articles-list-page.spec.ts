import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminLanguageService } from '../../admin-language.service';
import { NotificationService } from '../../access-control/services/notification.service';
import { PermissionService } from '../../access-control/services/permission.service';
import type { Article, ArticleCategory, ArticleStatusFilter } from './article.models';
import { ArticlesListPage } from './articles-list-page';
import { ArticlesService } from './articles.service';

interface ArticlesListInternals {
  articles: () => Article[];
  filteredArticles: () => Article[];
  visibleArticles: () => Article[];
  selectedArticle: { (): Article | null; set: (value: Article | null) => void };
  searchTerm: { (): string; set: (value: string) => void };
  statusFilter: { (): ArticleStatusFilter; set: (value: ArticleStatusFilter) => void };
  categoryFilter: { (): 'all' | ArticleCategory; set: (value: 'all' | ArticleCategory) => void };
  page: { (): number; set: (value: number) => void };
  totalPages: () => number;
  clearFilters: () => void;
  goToPage: (page: number) => void;
  toggleStatus: (article: Article) => void;
  confirmDeleteArticle: (article: Article) => void;
  deleteArticle: () => void;
  pendingDelete: () => Article | null;
}

const createPage = async () => {
  await TestBed.configureTestingModule({
    imports: [ArticlesListPage],
    providers: [provideRouter([])]
  }).compileComponents();
  const fixture = TestBed.createComponent(ArticlesListPage);
  fixture.detectChanges();
  return fixture;
};

const internals = (fixture: Awaited<ReturnType<typeof createPage>>) =>
  fixture.componentInstance as unknown as ArticlesListInternals;

describe('ArticlesListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('renders the first page of articles from ArticlesService', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ArticlesService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(page.articles()).toHaveLength(service.articles().length);
    expect(page.articles).toBe(service.articles);
    expect(page.totalPages()).toBe(2);
    expect(compiled.querySelector('.article-title')?.textContent).toContain('How to Choose the Right Running Shoes');
    expect(compiled.querySelector('.category-cell')?.textContent).toContain('Product Guides');
    expect(compiled.querySelector('.author-cell')?.textContent).toContain('Sara Ahmadi');
    expect(compiled.querySelector('.status-badge')?.textContent).toContain('Published');
    expect(compiled.querySelector('.pagination-bar')?.textContent).toContain('of 14');
  });

  it('searches by title and slug case-insensitively and resets to page 1', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;

    page.page.set(2);
    fixture.detectChanges();

    const search = (value: string) => {
      searchInput.value = value;
      searchInput.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };

    search('lookbook');
    expect(page.filteredArticles().map(article => article.id)).toEqual(['article-002']);
    expect(page.page()).toBe(1);

    search('LEATHER-CARE');
    expect(page.filteredArticles().map(article => article.id)).toEqual(['article-014']);

    search('WAREHOUSE UPGRADE');
    expect(page.filteredArticles().map(article => article.id)).toEqual(['article-003']);

    search('missing article');
    expect(page.filteredArticles()).toHaveLength(0);
    expect(compiled.querySelector('.empty-state')).toBeTruthy();
  });

  it('combines search, status, and category filters', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;
    const searchInput = compiled.querySelector('input[type="search"]') as HTMLInputElement;
    const [statusSelect, categorySelect] = Array.from(compiled.querySelectorAll<HTMLSelectElement>('.filter-field select'));

    page.page.set(2);
    fixture.detectChanges();

    searchInput.value = 'holiday';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.filteredArticles().map(article => article.id)).toEqual(['article-011']);

    statusSelect.value = 'published';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.page()).toBe(1);
    expect(page.filteredArticles()).toHaveLength(0);

    searchInput.value = 'guide';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.filteredArticles().map(article => article.id)).toEqual(['article-014']);

    statusSelect.value = 'archived';
    statusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.filteredArticles().map(article => article.id)).toEqual(['article-011']);

    categorySelect.value = 'Company News';
    categorySelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.page()).toBe(1);
    expect(page.filteredArticles()).toHaveLength(0);

    categorySelect.value = 'Product Guides';
    categorySelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(page.filteredArticles().map(article => article.id)).toEqual(['article-011']);
  });

  it('pages through results and respects pagination boundaries', async () => {
    const fixture = await createPage();
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    page.goToPage(0);
    expect(page.page()).toBe(1);

    page.goToPage(2);
    fixture.detectChanges();
    expect(page.visibleArticles().map(article => article.id)).toEqual([
      'article-011',
      'article-012',
      'article-013',
      'article-014'
    ]);
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(4);
    expect(compiled.querySelector('.pagination-bar')?.textContent).toContain('Page 2 / 2');

    page.goToPage(99);
    expect(page.page()).toBe(2);
  });

  it('moves to the last valid page when filtering reduces the result count', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.page.set(2);
    fixture.detectChanges();
    expect(page.page()).toBe(2);

    page.statusFilter.set('draft');
    fixture.detectChanges();

    expect(page.filteredArticles()).toHaveLength(3);
    expect(page.totalPages()).toBe(1);
    expect(page.page()).toBe(1);
  });

  it('clears search, status, and category filters', async () => {
    const fixture = await createPage();
    const page = internals(fixture);

    page.searchTerm.set('guide');
    page.statusFilter.set('archived');
    page.categoryFilter.set('Product Guides');
    page.page.set(2);
    fixture.detectChanges();

    page.clearFilters();
    fixture.detectChanges();

    expect(page.searchTerm()).toBe('');
    expect(page.statusFilter()).toBe('all');
    expect(page.categoryFilter()).toBe('all');
    expect(page.page()).toBe(1);
    expect(page.filteredArticles()).toHaveLength(14);
  });

  it('deletes the last item on the current page and falls back to the first page', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ArticlesService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);

    page.goToPage(2);
    fixture.detectChanges();

    for (let index = 0; index < 4; index++) {
      const last = page.visibleArticles()[0];
      page.confirmDeleteArticle(last);
      expect(page.pendingDelete()?.id).toBe(last.id);
      page.deleteArticle();
      fixture.detectChanges();
      expect(service.getById(last.id)).toBeUndefined();
      expect(page.pendingDelete()).toBeNull();
    }

    expect(service.articles()).toHaveLength(10);
    expect(page.totalPages()).toBe(1);
    expect(page.page()).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(notifications.current()?.message).toBe('Article deleted.');
  });

  it('shows article details with metadata, tags, image, and content', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ArticlesService);
    const page = internals(fixture);
    const compiled = fixture.nativeElement as HTMLElement;

    page.selectedArticle.set(service.getById('article-001')!);
    fixture.detectChanges();

    const dialog = compiled.querySelector('.cms-details-dialog');
    expect(dialog).toBeTruthy();
    expect(dialog?.textContent).toContain('How to Choose the Right Running Shoes');
    expect(dialog?.textContent).toContain('Product Guides');
    expect(dialog?.textContent).toContain('Sara Ahmadi');
    expect(dialog?.textContent).toContain('running');
    expect(dialog?.querySelector('.article-image')?.getAttribute('src')).toBe('https://images.example.com/blog/running-shoes.jpg');
    expect(dialog?.textContent).toContain('Choosing running shoes starts');
    expect(dialog?.textContent).toContain('Jan 8, 2026');

    page.selectedArticle.set({ ...service.getById('article-001')!, featuredImageUrl: '', tags: [] });
    fixture.detectChanges();
    expect(compiled.querySelector('.article-muted')?.textContent).toContain('No featured image');
    expect(compiled.querySelector('.cms-details-dialog')?.textContent).toContain('No tags');

    (compiled.querySelector('.article-dialog header button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(compiled.querySelector('.cms-details-dialog')).toBeNull();
  });

  it('publishes and unpublishes an article', async () => {
    const fixture = await createPage();
    const service = TestBed.inject(ArticlesService);
    const notifications = TestBed.inject(NotificationService);
    const page = internals(fixture);

    page.toggleStatus(service.getById('article-008')!);
    fixture.detectChanges();

    expect(service.getById('article-008')?.status).toBe('published');
    expect(notifications.current()?.message).toBe('Article published.');

    page.toggleStatus(service.getById('article-008')!);
    fixture.detectChanges();

    expect(service.getById('article-008')?.status).toBe('draft');
    expect(notifications.current()?.message).toBe('Article moved to draft.');
  });

  it('hides create, edit, publish, and delete actions without content management permissions', async () => {
    const fixture = await createPage();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.primary-action')).toBeTruthy();
    expect(compiled.querySelector('.view-action')).toBeTruthy();
    expect(compiled.querySelector('.publish-action')).toBeTruthy();
    expect(compiled.querySelector('.edit-action')).toBeTruthy();
    expect(compiled.querySelector('.delete-action')).toBeTruthy();

    TestBed.inject(PermissionService).setMockUser('user-002');
    fixture.detectChanges();

    expect(compiled.querySelector('.primary-action')).toBeNull();
    expect(compiled.querySelector('.view-action')).toBeTruthy();
    expect(compiled.querySelector('.publish-action')).toBeNull();
    expect(compiled.querySelector('.edit-action')).toBeNull();
    expect(compiled.querySelector('.delete-action')).toBeNull();
    expect(compiled.querySelectorAll('tbody tr')).toHaveLength(10);
  });

  it('switches page copy and direction for English, Persian, German, and Arabic', async () => {
    const fixture = await createPage();
    const i18n = TestBed.inject(AdminLanguageService);
    const compiled = fixture.nativeElement as HTMLElement;

    const cases = [
      { language: 'en', direction: 'ltr', title: 'Blog & Articles' },
      { language: 'fa', direction: 'rtl', title: 'وبلاگ و مقالات' },
      { language: 'de', direction: 'ltr', title: 'Blog & Artikel' },
      { language: 'ar', direction: 'rtl', title: 'المدونة والمقالات' }
    ] as const;

    for (const testCase of cases) {
      i18n.language.set(testCase.language);
      fixture.detectChanges();

      expect(compiled.querySelector('main')?.getAttribute('dir')).toBe(testCase.direction);
      expect(compiled.querySelector('h1')?.textContent).toContain(testCase.title);
    }
  });
});
