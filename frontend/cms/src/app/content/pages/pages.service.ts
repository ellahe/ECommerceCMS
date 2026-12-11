import { Injectable, signal } from '@angular/core';
import type { CmsPage, PageDraft, PageStatus } from './page.models';
import { MOCK_PAGES } from './pages.mock';

@Injectable({ providedIn: 'root' })
export class PagesService {
  private readonly pageState = signal<CmsPage[]>(MOCK_PAGES.map(page => ({ ...page })));
  readonly pages = this.pageState.asReadonly();

  getById(id: string): CmsPage | undefined {
    return this.pageState().find(page => page.id === id);
  }

  slugExists(slug: string, exceptId?: string): boolean {
    const normalized = slug.trim().toLocaleLowerCase();
    return this.pageState().some(page => {
      if (page.id === exceptId) {
        return false;
      }
      return page.slug.toLocaleLowerCase() === normalized;
    });
  }

  create(draft: PageDraft): CmsPage | undefined {
    if (this.slugExists(draft.slug)) {
      return undefined;
    }

    const timestamp = new Date().toISOString();
    const page: CmsPage = {
      ...draft,
      slug: draft.slug.trim(),
      id: crypto.randomUUID(),
      createdAt: timestamp,
      updatedAt: timestamp
    };
    this.pageState.update(pages => [page, ...pages]);
    return page;
  }

  update(id: string, draft: PageDraft): CmsPage | undefined {
    if (this.slugExists(draft.slug, id)) {
      return undefined;
    }

    let updated: CmsPage | undefined;
    this.pageState.update(pages => pages.map(page => {
      if (page.id !== id) {
        return page;
      }
      updated = {
        ...page,
        ...draft,
        slug: draft.slug.trim(),
        id,
        updatedAt: new Date().toISOString()
      };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.pageState().some(page => page.id === id);
    if (!exists) {
      return false;
    }
    this.pageState.update(pages => pages.filter(page => page.id !== id));
    return true;
  }

  setStatus(id: string, status: PageStatus): CmsPage | undefined {
    let updated: CmsPage | undefined;
    this.pageState.update(pages => pages.map(page => {
      if (page.id !== id) {
        return page;
      }
      updated = { ...page, status, updatedAt: new Date().toISOString() };
      return updated;
    }));
    return updated;
  }
}
