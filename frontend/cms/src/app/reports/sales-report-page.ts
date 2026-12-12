import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminLanguageService } from '../admin-language.service';
import { ReportFilterState } from './report-filter';
import { formatReportMoney, formatReportNumber, formatReportRange } from './report-format';
import { reportBucketLabel } from './report-period';
import { REPORTS_COPY, type ReportsCopyKey } from './reports.copy';
import { ReportsService } from './reports.service';
import type { ReportPeriod } from './report.models';
import { ReportTrendChart } from './components/report-trend-chart';

@Component({
  selector: 'app-sales-report-page',
  standalone: true,
  imports: [RouterLink, ReportTrendChart],
  templateUrl: './sales-report-page.html',
  styleUrls: ['./report-shared.css', './report-widgets.css']
})
export class SalesReportPage {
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

  protected readonly summary = computed(() => this.reports.salesSummary(this.filters.range(), this.categoryId()));
  protected readonly series = computed(() => this.reports.salesSeries(this.filters.range(), { categoryId: this.categoryId() }));
  protected readonly trendPoints = computed(() => this.series().map(bucket => ({
    label: reportBucketLabel(bucket, this.i18n.language()),
    value: bucket.revenue
  })));
  protected readonly rows = computed(() => this.series().map(bucket => ({
    ...bucket,
    label: reportBucketLabel(bucket, this.i18n.language()),
    average: bucket.orders ? bucket.revenue / bucket.orders : 0
  })));
  protected readonly kpis = computed(() => [
    { key: 'revenue', label: this.text('totalRevenue'), value: this.money(this.summary().revenue) },
    { key: 'orders', label: this.text('totalOrders'), value: this.number(this.summary().orderCount) },
    { key: 'average', label: this.text('averageOrderValue'), value: this.money(this.summary().averageOrderValue) }
  ]);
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
