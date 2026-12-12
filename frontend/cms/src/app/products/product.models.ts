import type { AdminLanguage } from '../navigation/admin-menu.config';

export type ProductType = 'physical' | 'digital' | 'service';
export type StockStatus = 'in-stock' | 'out-of-stock' | 'preorder';
export type PublicationStatus = 'draft' | 'published' | 'inactive';
export type CurrencyCode = 'IRR' | 'USD' | 'EUR';

export interface Category {
  id: string;
  name: Record<AdminLanguage, string>;
}

export interface Brand {
  id: string;
  name: Record<AdminLanguage, string>;
  description?: Record<AdminLanguage, string>;
  logoUrl?: string;
  isActive: boolean;
}

export type BrandDraft = Omit<Brand, 'id'>;

export type AttributeType = 'text' | 'select' | 'multi-select';

export interface AttributeValue {
  id: string;
  value: Record<AdminLanguage, string>;
}

export interface Attribute {
  id: string;
  name: Record<AdminLanguage, string>;
  type: AttributeType;
  values: AttributeValue[];
  isActive: boolean;
}

export type AttributeDraft = Omit<Attribute, 'id'>;

export interface Warehouse {
  id: string;
  name: Record<AdminLanguage, string>;
}

export interface ProductInventory {
  quantity: number | null;
  minimumQuantity: number | null;
  warehouseId: string | null;
  status: StockStatus;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  brandId: string | null;
  type: ProductType;
  shortDescription: string;
  fullDescription: string;
  regularPrice: number;
  salePrice: number | null;
  purchasePrice: number | null;
  currency: CurrencyCode;
  inventory: ProductInventory | null;
  mainImage: File | null;
  galleryImages: File[];
  publicationStatus: PublicationStatus;
  showOnHomepage: boolean;
  featured: boolean;
  attributes?: Record<string, string | string[]>;
}

export type ProductDraft = Omit<Product, 'id'>;
export type CategoryDraft = Omit<Category, 'id'>;

export interface VariantAttributeValue {
  attributeId: string;
  value: string | string[];
}

export interface Variant {
  id: string;
  productId: string;
  sku: string;
  attributes: Record<string, string | string[]>;
  regularPrice: number;
  salePrice: number | null;
  purchasePrice: number | null;
  inventory: ProductInventory | null;
  isActive: boolean;
}

export type VariantDraft = Omit<Variant, 'id'>;
