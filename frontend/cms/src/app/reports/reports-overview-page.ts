import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminLanguageService } from '../admin-language.service';
import { resolveReportRange } from './report-dates';
import { formatReportMoney, formatReportNumber } from './report-format';
import { REPORTS_COPY, type ReportsCopyKey } from './reports.copy';
import { ReportsService } from './reports.service';

interface ReportLinkCard {
  route: string;
  titleKey: ReportsCopyKey;
  descriptionKey: ReportsCopyKey;
}

@Component({
  selector: 'app-reports-overview-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './reports-overview-page.html',
  styleUrls: ['./report-shared.css', './report-widgets.css']
})
export class ReportsOverviewPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly reports = inject(ReportsService);
  private readonly range = resolveReportRange('30d');

  protected readonly kpis = computed(() => {
    const summary = this.reports.salesSummary(this.range);
    const units = this.reports.productPerformance(this.range).reduce((sum, row) => sum + row.quantity, 0);
    const inventory = this.reports.inventorySummary(this.range);
    return [
      { key: 'revenue', label: this.text('overviewRevenue'), value: this.money(summary.revenue) },
      { key: 'orders', label: this.text('overviewOrders'), value: this.number(summary.orderCount) },
      { key: 'units', label: this.text('overviewUnits'), value: this.number(units) },
      { key: 'lowStock', label: this.text('overviewLowStock'), value: this.number(inventory.lowStockCount + inventory.outOfStockCount) }
    ];
  });

  protected readonly cards: readonly ReportLinkCard[] = [
    { route: '/reports/sales', titleKey: 'salesReport', descriptionKey: 'salesReportDescription' },
    { route: '/reports/orders', titleKey: 'ordersReport', descriptionKey: 'ordersReportDescription' },
    { route: '/reports/best-sellers', titleKey: 'productsReport', descriptionKey: 'productsReportDescription' },
    { route: '/reports/customers', titleKey: 'customersReport', descriptionKey: 'customersReportDescription' },
    { route: '/reports/inventory', titleKey: 'inventoryReport', descriptionKey: 'inventoryReportDescription' }
  ];

  protected text(key: ReportsCopyKey): string {
    return REPORTS_COPY[this.i18n.language()][key];
  }

  protected number(value: number): string {
    return formatReportNumber(value, this.i18n.language());
  }

  protected money(value: number): string {
    return formatReportMoney(value, this.i18n.language(), this.text('currencyUnit'));
  }
}
