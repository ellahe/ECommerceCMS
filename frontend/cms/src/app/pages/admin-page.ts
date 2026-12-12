import { NgComponentOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideClipboardList, LucideCreditCard, LucidePackage, LucideUsers, type LucideIcon } from '@lucide/angular';
import { ActivatedRoute } from '@angular/router';
import type { LocalizedLabel } from '../navigation/admin-menu.config';
import { AdminLanguageService } from '../admin-language.service';
import { OrdersService } from '../orders/orders.service';
import { ProductsService } from '../products/products.service';
import { UsersService } from '../access-control/services/users.service';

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
  private readonly ordersService = inject(OrdersService);
  private readonly productsService = inject(ProductsService);
  private readonly usersService = inject(UsersService);
  private readonly routeData = toSignal(this.route.data, { initialValue: this.route.snapshot.data });

  protected readonly menuId = computed(() => this.routeData()['menuId'] as string);
  protected readonly pageLabel = computed(() => {
    const label = this.routeData()['menuLabel'] as LocalizedLabel;
    return label[this.i18n.language()];
  });
  protected readonly isDashboard = computed(() => this.menuId() === 'dashboard');

  protected readonly totalOrders = computed(() => this.ordersService.orders().length);
  protected readonly netSales = computed(() => this.ordersService.orders()
    .filter(order => order.paymentStatus === 'paid')
    .reduce((sum, order) => sum + order.total, 0));
  protected readonly activeProducts = computed(() => this.productsService.products()
    .filter(product => product.publicationStatus === 'published').length);
  protected readonly customers = computed(() => this.usersService.users().length);

  protected readonly metrics = computed<{ key: string; label: string; icon: LucideIcon; value: string }[]>(() => [
    { key: 'totalOrders', label: this.i18n.text('totalOrders'), icon: LucideClipboardList, value: this.formatNumber(this.totalOrders()) },
    { key: 'netSales', label: this.i18n.text('netSales'), icon: LucideCreditCard, value: this.formatNumber(this.netSales()) },
    { key: 'activeProducts', label: this.i18n.text('activeProducts'), icon: LucidePackage, value: this.formatNumber(this.activeProducts()) },
    { key: 'customers', label: this.i18n.text('customers'), icon: LucideUsers, value: this.formatNumber(this.customers()) },
  ]);
  protected readonly iconInputs = { size: 18 };

  protected formatNumber(value: number): string {
    const locale = { en: 'en-US', fa: 'fa-IR', de: 'de-DE', ar: 'ar-SA' }[this.i18n.language()];
    return new Intl.NumberFormat(locale).format(value);
  }
}
