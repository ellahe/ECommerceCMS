import { Injectable, signal } from '@angular/core';
import type { Banner, BannerDraft, BannerStatus } from './banner.models';
import { MOCK_BANNERS } from './banners.mock';

@Injectable({ providedIn: 'root' })
export class BannersService {
  private readonly bannerState = signal<Banner[]>(MOCK_BANNERS.map(banner => ({ ...banner })));
  readonly banners = this.bannerState.asReadonly();

  getById(id: string): Banner | undefined {
    return this.bannerState().find(banner => banner.id === id);
  }

  nextDisplayOrder(): number {
    return Math.max(0, ...this.bannerState().map(banner => banner.displayOrder)) + 1;
  }

  create(draft: BannerDraft): Banner {
    const timestamp = new Date().toISOString();
    const banner: Banner = {
      ...draft,
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim(),
      imageUrl: draft.imageUrl.trim(),
      mobileImageUrl: draft.mobileImageUrl.trim(),
      targetLink: draft.targetLink.trim(),
      ctaText: draft.ctaText.trim(),
      id: crypto.randomUUID(),
      createdAt: timestamp,
      updatedAt: timestamp
    };
    this.bannerState.update(banners => [banner, ...banners]);
    return banner;
  }

  update(id: string, draft: BannerDraft): Banner | undefined {
    let updated: Banner | undefined;
    this.bannerState.update(banners => banners.map(banner => {
      if (banner.id !== id) {
        return banner;
      }
      updated = {
        ...banner,
        ...draft,
        title: draft.title.trim(),
        subtitle: draft.subtitle.trim(),
        imageUrl: draft.imageUrl.trim(),
        mobileImageUrl: draft.mobileImageUrl.trim(),
        targetLink: draft.targetLink.trim(),
        ctaText: draft.ctaText.trim(),
        id,
        updatedAt: new Date().toISOString()
      };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.bannerState().some(banner => banner.id === id);
    if (!exists) {
      return false;
    }
    this.bannerState.update(banners => banners.filter(banner => banner.id !== id));
    return true;
  }

  setStatus(id: string, status: BannerStatus): Banner | undefined {
    let updated: Banner | undefined;
    this.bannerState.update(banners => banners.map(banner => {
      if (banner.id !== id) {
        return banner;
      }
      updated = { ...banner, status, updatedAt: new Date().toISOString() };
      return updated;
    }));
    return updated;
  }
}
