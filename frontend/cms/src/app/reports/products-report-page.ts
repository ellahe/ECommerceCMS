import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminLanguageService } from '../admin-language.service';
import { ReportBarChart, type ReportBarRow } from './components/report-bar-chart';
import { ReportFilterState } from './report-filter';
import { formatReportMoney, formatReportNumber, formatReportRange } from './report-format';
import { REPORTS_COPY, type ReportsCopyKey } from './reports.copy';
import { ReportsService } from './reports.service';
import type { ReportPeriod } from './report.models';

@Component({
  selector: 'app-products-report-page',
  standalone: true,
  imports: [RouterLink, ReportBarChart],
  templateUrl: './products-report-page.html',
  styleUrls: ['./report-shared.css', './report-widgets.css']
})
export class ProductsReportPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly reports = inject(ReportsService);
  protected readonly filters = new ReportFilterState();
  protected readonly categoryId = signal('all');
  protected readonly categories = this.reports.categories;
  protected readonly presets: readonly { key: ReportPeriod; label: ReportsCopyKey }[] = [
    { key: '7d', label: 'preset7d' },
    { key: '30d', label: 'preset30d' },
    { key: '90d', label: 'preset90d' },
    { key: 'year', label: 'presetYear' }
  ];

  protected readonly performance = computed(() => this.reports.productPerformance(this.filters.range(), this.categoryId()));
  protected readonly soldProducts = computed(() => this.performance().filter(row => row.quantity > 0));
  protected readonly bestSellers = computed(() => this.soldProducts().slice(0, 8));
  protected readonly lowPerformers = computed(() => [...this.performance()]
    .sort((left, right) => left.quantity - right.quantity || left.revenue - right.revenue || left.name.localeCompare(right.name))
    .slice(0, 3));
  protected readonly totalUnits = computed(() => this.soldProducts().reduce((sum, row) => sum + row.quantity, 0));
  protected readonly totalRevenue = computed(() => this.soldProducts().reduce((sum, row) => sum + row.revenue, 0));
  protected readonly kpis = computed(() => [
    { key: 'units', label: this.text('units'), value: this.number(this.totalUnits()) },
    { key: 'revenue', label: this.text('revenue'), value: this.money(this.totalRevenue()) },
    { key: 'productsSold', label: this.text('productsSold'), value: this.number(this.soldProducts().length) },
    { key: 'catalog', label: this.text('catalogProducts'), value: this.number(this.performance().length) }
  ]);
  protected readonly barRows = computed<ReportBarRow[]>(() => this.soldProducts()
    .filter(row => row.revenue > 0)
    .slice(0, 6)
    .map(row => ({ label: row.name, value: row.revenue, tone: 'positive' })));
  protected readonly rangeLabel = computed(() => formatReportRange(this.filters.range(), this.i18n.language()));
  protected readonly moneyFormatter = (value: number): string => this.money(value);

  protected text(key: ReportsCopyKey): string {
    return REPORTS_COPY[this.i18n.language()][key];
  }

  protected updateCategory(event: Event): void {
    this.categoryId.set((event.target as HTMLSelectElement).value);
  }

  protected number(value: number): string {
    return formatReportNumber(value, this.i18n.language());
  }

  protected money(value: number): string {
    return formatReportMoney(value, this.i18n.language(), this.text('currencyUnit'));
  }
}
