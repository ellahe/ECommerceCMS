import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideImages, LucidePencil, LucidePlus, LucidePower, LucideSearch, LucideTrash2 } from '@lucide/angular';
import { AdminLanguageService } from '../../admin-language.service';
import { ConfirmDialog } from '../../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../../access-control/directives/has-permission.directive';
import { NotificationService } from '../../access-control/services/notification.service';
import type { Banner, BannerStatusFilter, BannerTypeFilter } from './banner.models';
import { BANNERS_COPY, type BannersCopyKey } from './banners.copy';
import { BannersService } from './banners.service';

@Component({
  selector: 'app-banners-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucideImages, LucidePencil, LucidePlus, LucidePower, LucideSearch, LucideTrash2],
  templateUrl: './banners-list-page.html',
  styleUrl: './banners-list-page.css'
})
export class BannersListPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly bannersService = inject(BannersService);
  private readonly notifications = inject(NotificationService);

  protected readonly banners = this.bannersService.banners;
  protected readonly searchTerm = signal('');
  protected readonly typeFilter = signal<BannerTypeFilter>('all');
  protected readonly statusFilter = signal<BannerStatusFilter>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 10;
  protected readonly pendingDelete = signal<Banner | null>(null);
  protected readonly failedThumbnails = signal<ReadonlySet<string>>(new Set());

  protected readonly filteredBanners = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const type = this.typeFilter();
    const status = this.statusFilter();
    return this.banners()
      .filter(banner => {
        const matchesSearch = !search ||
          banner.title.toLocaleLowerCase().includes(search) ||
          banner.subtitle.toLocaleLowerCase().includes(search);
        const matchesType = type === 'all' || banner.type === type;
        const matchesStatus = status === 'all' || banner.status === status;
        return matchesSearch && matchesType && matchesStatus;
      })
      .sort((left, right) => left.displayOrder - right.displayOrder || left.title.localeCompare(right.title));
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredBanners().length / this.pageSize)));
  protected readonly visibleBanners = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredBanners().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredBanners().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredBanners().length));

  protected readonly hasActiveFilters = computed(() =>
    this.searchTerm() !== '' || this.typeFilter() !== 'all' || this.statusFilter() !== 'all'
  );

  protected thumbnailUrl(banner: Banner): string | null {
    return banner.imageUrl && !this.failedThumbnails().has(banner.id) ? banner.imageUrl : null;
  }

  protected handleThumbnailError(banner: Banner): void {
    this.failedThumbnails.update(ids => new Set(ids).add(banner.id));
  }

  constructor() {
    effect(() => {
      const lastPage = this.totalPages();
      if (this.page() > lastPage) {
        this.page.set(lastPage);
      }
    });
  }

  protected text(key: BannersCopyKey): string {
    return BANNERS_COPY[this.i18n.language()][key];
  }

  protected formatDate(value: string): string {
    const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
    return new Intl.DateTimeFormat(this.locale(), {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  }

  protected scheduleLabel(banner: Banner): string {
    if (banner.startDate && banner.endDate) {
      return `${this.formatDate(banner.startDate)} – ${this.formatDate(banner.endDate)}`;
    }
    if (banner.startDate) {
      return this.formatDate(banner.startDate);
    }
    if (banner.endDate) {
      return this.formatDate(banner.endDate);
    }
    return this.text('noSchedule');
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateTypeFilter(event: Event): void {
    this.typeFilter.set((event.target as HTMLSelectElement).value as BannerTypeFilter);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as BannerStatusFilter);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.typeFilter.set('all');
    this.statusFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected toggleStatus(banner: Banner): void {
    const nextStatus = banner.status === 'active' ? 'inactive' : 'active';
    const updated = this.bannersService.setStatus(banner.id, nextStatus);
    if (updated) {
      this.notifications.success(this.text(updated.status === 'active' ? 'activatedNotice' : 'deactivatedNotice'));
    }
  }

  protected confirmDeleteBanner(banner: Banner): void {
    this.pendingDelete.set(banner);
  }

  protected deleteBanner(): void {
    const banner = this.pendingDelete();
    if (!banner) {
      return;
    }
    const success = this.bannersService.delete(banner.id);
    this.pendingDelete.set(null);
    if (success) {
      this.notifications.success(this.text('deleted'));
    }
  }

  private locale(): string {
    return { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
  }
}
