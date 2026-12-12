import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucideMegaphone } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import { ConfirmDialog } from '../access-control/shared/components/confirm-dialog';
import { HasPermissionDirective } from '../access-control/directives/has-permission.directive';
import { NotificationService } from '../access-control/services/notification.service';
import { PermissionService } from '../access-control/services/permission.service';
import { CAMPAIGNS_COPY, type CampaignsCopyKey } from './campaigns.copy';
import { CampaignsService } from './campaigns.service';
import type { Campaign, CampaignStatus, CampaignScope } from './campaign.models';

@Component({
  selector: 'app-campaign-list-page',
  standalone: true,
  imports: [RouterLink, HasPermissionDirective, ConfirmDialog, LucidePlus, LucideSearch, LucidePencil, LucideTrash2, LucideMegaphone],
  templateUrl: './campaign-list-page.html',
  styleUrl: './campaign-list-page.css'
})
export class CampaignListPage {
  protected readonly i18n = inject(AdminLanguageService);
  protected readonly campaignsService = inject(CampaignsService);
  protected readonly notifications = inject(NotificationService);
  private readonly permissions = inject(PermissionService);

  protected readonly campaigns = this.campaignsService.campaigns;
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<'all' | CampaignStatus>('all');
  protected readonly scopeFilter = signal<'all' | CampaignScope>('all');
  protected readonly page = signal(1);
  protected readonly pageSize = 6;
  protected readonly pendingDelete = signal<Campaign | null>(null);
  protected readonly selectedCampaign = signal<Campaign | null>(null);

  protected readonly canCreate = computed(() => this.permissions.hasPermission('Discounts.Create'));
  protected readonly canEdit = computed(() => this.permissions.hasPermission('Discounts.Edit'));
  protected readonly canDelete = computed(() => this.permissions.hasPermission('Discounts.Delete'));

  protected readonly filteredCampaigns = computed(() => {
    const search = this.searchTerm().trim().toLocaleLowerCase();
    const status = this.statusFilter();
    const scope = this.scopeFilter();
    return this.campaigns().filter(campaign => {
      const computedStatus = this.campaignsService.computeStatus(campaign);
      const matchesSearch = !search ||
        campaign.name.toLocaleLowerCase().includes(search) ||
        (campaign.description ?? '').toLocaleLowerCase().includes(search);
      const matchesStatus = status === 'all' || computedStatus === status;
      const matchesScope = scope === 'all' || campaign.scope === scope;
      return matchesSearch && matchesStatus && matchesScope;
    });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredCampaigns().length / this.pageSize)));
  protected readonly visibleCampaigns = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredCampaigns().slice(start, start + this.pageSize);
  });
  protected readonly firstVisible = computed(() => this.filteredCampaigns().length ? (this.page() - 1) * this.pageSize + 1 : 0);
  protected readonly lastVisible = computed(() => Math.min(this.page() * this.pageSize, this.filteredCampaigns().length));

  protected text(key: CampaignsCopyKey): string {
    return CAMPAIGNS_COPY[this.i18n.language()][key];
  }

  protected campaignStatusLabel(campaign: Campaign): string {
    const computed = this.campaignsService.computeStatus(campaign);
    return this.text(computed === 'active' ? 'isActive' : computed === 'inactive' ? 'isInactive' : computed === 'expired' ? 'isExpired' : 'isScheduled');
  }

  protected scopeLabel(scope: CampaignScope): string {
    return this.text(scope === 'order' ? 'scopeOrder' : scope === 'products' ? 'scopeProducts' : 'scopeCategories');
  }

  protected discountCount(campaign: Campaign): number {
    return campaign.discounts.length;
  }

  protected formatDate(value: string): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(value));
  }

  protected updateSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected updateStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | CampaignStatus);
    this.page.set(1);
  }

  protected updateScopeFilter(event: Event): void {
    this.scopeFilter.set((event.target as HTMLSelectElement).value as 'all' | CampaignScope);
    this.page.set(1);
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.scopeFilter.set('all');
    this.page.set(1);
  }

  protected goToPage(page: number): void {
    this.page.set(Math.min(Math.max(page, 1), this.totalPages()));
  }

  protected confirmDeleteCampaign(campaign: Campaign): void {
    this.pendingDelete.set(campaign);
  }

  protected deleteCampaign(): void {
    const campaign = this.pendingDelete();
    if (!campaign) {
      return;
    }
    const success = this.campaignsService.delete(campaign.id);
    this.pendingDelete.set(null);
    if (success) {
      this.notifications.success(this.text('deleted'));
      this.goToPage(this.page());
    }
  }

  protected viewCampaign(campaign: Campaign): void {
    this.selectedCampaign.set(campaign);
  }

  protected closeDetails(): void {
    this.selectedCampaign.set(null);
  }

  protected toggleStatus(campaign: Campaign): void {
    const current = this.campaignsService.computeStatus(campaign);
    const next = current === 'active' ? 'inactive' : 'active';
    this.campaignsService.setStatus(campaign.id, next);
    this.notifications.success(this.text(next === 'active' ? 'isActive' : 'isInactive'));
  }
}
