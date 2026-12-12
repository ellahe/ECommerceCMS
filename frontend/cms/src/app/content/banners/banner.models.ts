export type BannerType = 'banner' | 'slider';
export type BannerStatus = 'active' | 'inactive';
export type BannerTypeFilter = 'all' | BannerType;
export type BannerStatusFilter = 'all' | BannerStatus;

export const BANNER_TYPES: readonly BannerType[] = ['banner', 'slider'];
export const BANNER_STATUSES: readonly BannerStatus[] = ['active', 'inactive'];

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  type: BannerType;
  imageUrl: string;
  mobileImageUrl: string;
  targetLink: string;
  ctaText: string;
  displayOrder: number;
  status: BannerStatus;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type BannerDraft = Pick<
  Banner,
  'title' | 'subtitle' | 'type' | 'imageUrl' | 'mobileImageUrl' | 'targetLink' | 'ctaText' | 'displayOrder' | 'status' | 'startDate' | 'endDate'
>;
