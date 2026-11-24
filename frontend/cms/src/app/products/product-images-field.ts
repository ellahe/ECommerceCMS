import { Component, inject, input, output } from '@angular/core';
import { LucideImage, LucidePlus, LucideTrash2, LucideUpload } from '@lucide/angular';
import { AdminLanguageService } from '../admin-language.service';
import type { ProductImagePreview } from './product-image';
import { PRODUCT_PAGE_COPY, type ProductPageCopyKey } from './product-page.copy';

@Component({
  selector: 'app-product-images-field',
  standalone: true,
  imports: [LucideImage, LucidePlus, LucideTrash2, LucideUpload],
  templateUrl: './product-images-field.html',
  styleUrl: './product-images-field.css'
})
export class ProductImagesField {
  protected readonly i18n = inject(AdminLanguageService);
  readonly mainImage = input<ProductImagePreview | null>(null);
  readonly galleryImages = input<ProductImagePreview[]>([]);
  readonly imageError = input<string | null>(null);
  readonly mainImageSelected = output<File>();
  readonly galleryImagesSelected = output<File[]>();
  readonly mainImageRemoved = output<void>();
  readonly galleryImageRemoved = output<string>();

  protected onMainImageInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const file = inputElement.files?.[0];
    inputElement.value = '';
    if (file) {
      this.mainImageSelected.emit(file);
    }
  }

  protected onGalleryImagesInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const files = Array.from(inputElement.files ?? []);
    inputElement.value = '';
    if (files.length) {
      this.galleryImagesSelected.emit(files);
    }
  }

  protected formatFileSize(file: File): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return Math.round(file.size / 1024).toLocaleString(locale);
  }

  protected text(key: ProductPageCopyKey): string {
    return PRODUCT_PAGE_COPY[this.i18n.language()][key];
  }
}
