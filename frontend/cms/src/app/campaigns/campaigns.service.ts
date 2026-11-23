import { Injectable, inject, signal } from '@angular/core';
import type { Campaign, CampaignDraft } from './campaign.models';
import type { Discount } from '../discounts/discount.models';
import { MOCK_CAMPAIGNS } from './campaign-mock-data';
import { DiscountsService } from '../discounts/discounts.service';

@Injectable({ providedIn: 'root' })
export class CampaignsService {
  private readonly campaignState = signal<Campaign[]>(MOCK_CAMPAIGNS.map(campaign => ({ ...campaign })));
  readonly campaigns = this.campaignState.asReadonly();
  private readonly discountsService = inject(DiscountsService);

  getById(id: string): Campaign | undefined {
    return this.campaignState().find(campaign => campaign.id === id);
  }

  create(draft: CampaignDraft): Campaign {
    const campaign: Campaign = {
      ...draft,
      id: crypto.randomUUID(),
      discounts: draft.discounts.map(ref => {
        const discount = this.discountsService.getById(ref.discountId);
        return {
          discountId: ref.discountId,
          code: discount?.code ?? ref.code,
          name: discount?.name ?? ref.name,
          type: discount?.type ?? ref.type,
          value: discount?.value ?? ref.value
        };
      }),
      createdAt: new Date().toISOString()
    };
    this.campaignState.update(campaigns => [campaign, ...campaigns]);
    return campaign;
  }

  update(id: string, draft: CampaignDraft): Campaign | undefined {
    let updated: Campaign | undefined;
    this.campaignState.update(campaigns => campaigns.map(campaign => {
      if (campaign.id !== id) {
        return campaign;
      }
      updated = {
        ...draft,
        id,
        discounts: draft.discounts.map(ref => {
          const discount = this.discountsService.getById(ref.discountId);
          return {
            discountId: ref.discountId,
            code: discount?.code ?? ref.code,
            name: discount?.name ?? ref.name,
            type: discount?.type ?? ref.type,
            value: discount?.value ?? ref.value
          };
        }),
        createdAt: campaign.createdAt,
        updatedAt: new Date().toISOString()
      };
      return updated;
    }));
    return updated;
  }

  delete(id: string): boolean {
    const exists = this.campaignState().some(campaign => campaign.id === id);
    if (!exists) {
      return false;
    }
    this.campaignState.update(campaigns => campaigns.filter(campaign => campaign.id !== id));
    return true;
  }

  setStatus(id: string, status: CampaignStatus): void {
    this.campaignState.update(campaigns => campaigns.map(campaign => campaign.id === id ? { ...campaign, status } : campaign));
  }

  computeStatus(campaign: Campaign): CampaignStatus {
    const now = new Date();
    const start = new Date(campaign.startDate);
    const end = new Date(campaign.endDate);
    if (campaign.status === 'inactive') {
      return 'inactive';
    }
    if (now < start) {
      return 'scheduled';
    }
    if (now > end) {
      return 'expired';
    }
    return 'active';
  }

  discountExists(discountId: string): boolean {
    return this.discountsService.getById(discountId) !== undefined;
  }
}

export type CampaignStatus = 'active' | 'inactive' | 'expired' | 'scheduled';
