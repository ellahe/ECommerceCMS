import { Injectable, signal } from '@angular/core';
import type { Article, ArticleDraft, ArticleStatus } from './article.models';
import { MOCK_ARTICLES } from './articles.mock';

@Injectable({ providedIn: 'root' })
export class ArticlesService {
  private readonly articleState = signal<Article[]>(MOCK_ARTICLES.map(article => ({ ...article, tags: [...article.tags] })));
  readonly articles = this.articleState.asReadonly();

  getById(id: string): Article | undefined {
    return this.articleState().find(article => article.id === id);
  }

  slugExists(slug: string, exceptId?: string): boolean {
    const normalized = slug.trim().toLocaleLowerCase();
    return this.articleState().some(article => {
      if (article.id === exceptId) {
        return false;
      }
      return article.slug.toLocaleLowerCase() === normalized;
    });
  }

  create(draft: ArticleDraft): Article | undefined {
    if (this.slugExists(draft.slug)) {
      return undefined;
    }

    const timestamp = new Date().toISOString();
    const article: Article = {
      ...draft,
      slug: draft.slug.trim(),
      tags: [...draft.tags],
      id: crypto.randomUUID(),
      createdAt: timestamp,
      updatedAt: timestamp,
      publishedAt: draft.status === 'published' ? timestamp : undefined
    };
    this.articleState.update(articles => [article, ...articles]);
    return article;
  }

  update(id: string, draft: ArticleDraft): Article | undefined {
    if (this.slugExists(draft.slug, id)) {
      return undefined;
    }

    const timestamp = new Date().toISOString();
    let updated: Article | undefined;
    this.articleState.update(articles => articles.map(article => {
      if (article.id !== id) {
        return article;
      }
      updated = {
        ...article,
        ...draft,
        slug: draft.slug.trim(),
        tags: [...draft.tags],
        id,
        updatedAt: timestamp,
        publishedAt: this.nextPublishedAt(draft.status, article.publishedAt, timestamp)
      };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.articleState().some(article => article.id === id);
    if (!exists) {
      return false;
    }
    this.articleState.update(articles => articles.filter(article => article.id !== id));
    return true;
  }

  setStatus(id: string, status: ArticleStatus): Article | undefined {
    const timestamp = new Date().toISOString();
    let updated: Article | undefined;
    this.articleState.update(articles => articles.map(article => {
      if (article.id !== id) {
        return article;
      }
      updated = {
        ...article,
        status,
        updatedAt: timestamp,
        publishedAt: this.nextPublishedAt(status, article.publishedAt, timestamp)
      };
      return updated;
    }));
    return updated;
  }

  private nextPublishedAt(status: ArticleStatus, current: string | undefined, timestamp: string): string | undefined {
    if (status === 'published') {
      return current ?? timestamp;
    }
    if (status === 'archived') {
      return current;
    }
    return undefined;
  }
}
