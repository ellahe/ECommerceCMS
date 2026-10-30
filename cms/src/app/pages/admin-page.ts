import { NgComponentOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideClipboardList, LucideCreditCard, LucidePackage, LucideUsers, type LucideIcon } from '@lucide/angular';
import { ActivatedRoute } from '@angular/router';
import type { LocalizedLabel } from '../navigation/admin-menu.config';
import { AdminLanguageService } from '../admin-language.service';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [NgComponentOutlet],
  templateUrl: './admin-page.html',
  styleUrl: './admin-page.css'
})
export class AdminPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly i18n = inject(AdminLanguageService);
  private readonly routeData = toSignal(this.route.data, { initialValue: this.route.snapshot.data });

  protected readonly menuId = computed(() => this.routeData()['menuId'] as string);
  protected readonly pageLabel = computed(() => {
    const label = this.routeData()['menuLabel'] as LocalizedLabel;
    return label[this.i18n.language()];
  });
  protected readonly isDashboard = computed(() => this.menuId() === 'dashboard');
  protected readonly metrics = computed<{ key: string; label: string; icon: LucideIcon }[]>(() => [
    { key: 'totalOrders', label: this.i18n.text('totalOrders'), icon: LucideClipboardList },
    { key: 'netSales', label: this.i18n.text('netSales'), icon: LucideCreditCard },
    { key: 'activeProducts', label: this.i18n.text('activeProducts'), icon: LucidePackage },
    { key: 'customers', label: this.i18n.text('customers'), icon: LucideUsers }
  ]);
  protected readonly iconInputs = { size: 18 };
}
