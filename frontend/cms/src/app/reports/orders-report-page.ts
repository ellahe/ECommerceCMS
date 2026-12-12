import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminLanguageService } from '../admin-language.service';
import { ReportBarChart, type ReportBarRow, type ReportBarTone } from './components/report-bar-chart';
import { ReportTrendChart } from './components/report-trend-chart';
import { ReportFilterState } from './report-filter';
import { formatReportMoney, formatReportNumber, formatReportPercent, formatReportRange } from './report-format';
import { reportBucketLabel } from './report-period';
import { REPORTS_COPY, type ReportsCopyKey } from './reports.copy';
import { ReportsService } from './reports.service';
import type { OrderStatus, ReportPeriod } from './report.models';

@Component({
  selector: 'app-orders-report-page',
  standalone: true,
  imports: [RouterLink, ReportBarChart, ReportTrendChart],
  templateUrl: './orders-report-page.html',
  styleUrls: ['./report-shared.css', './report-widgets.css']
})
export class OrdersReportPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly reports = inject(ReportsService);
  protected readonly filters = new ReportFilterState();
  protected readonly statusFilter = signal<'all' | OrderStatus>('all');
  protected readonly presets: readonly { key: ReportPeriod; label: ReportsCopyKey }[] = [
    { key: '7d', label: 'preset7d' },
    { key: '30d', label: 'preset30d' },
    { key: '90d', label: 'preset90d' },
    { key: 'year', label: 'presetYear' }
  ];
  protected readonly statuses: readonly OrderStatus[] = ['pending', 'processing', 'completed', 'cancelled', 'refunded'];

  protected readonly orders = computed(() => this.reports.filterOrders(this.filters.range(), { status: this.statusFilter() }));
  protected readonly series = computed(() => this.reports.salesSeries(this.filters.range(), { status: this.statusFilter() }));
  protected readonly breakdown = computed(() => {
    const rows = this.reports.statusBreakdown(this.filters.range());
    const status = this.statusFilter();
    return status === 'all' ? rows : rows.filter(row => row.status === status);
  });
  protected readonly totalBreakdownOrders = computed(() => this.breakdown().reduce((sum, row) => sum + row.count, 0));
  protected readonly revenue = computed(() => this.orders().reduce((sum, order) => sum + order.total, 0));
  protected readonly kpis = computed(() => [
    { key: 'orders', label: this.text('totalOrders'), value: this.number(this.orders().length) },
    { key: 'revenue', label: this.text('totalRevenue'), value: this.money(this.revenue()) },
    { key: 'average', label: this.text('averageOrderValue'), value: this.money(this.orders().length ? this.revenue() / this.orders().length : 0) }
  ]);
  protected readonly trendPoints = computed(() => this.series().map(bucket => ({
    label: reportBucketLabel(bucket, this.i18n.language()),
    value: bucket.orders
  })));
  protected readonly breakdownRows = computed(() => this.breakdown().map(row => ({
    ...row,
    label: this.text(row.status),
    share: row.count / Math.max(1, this.totalBreakdownOrders()),
    tone: this.toneForStatus(row.status)
  })));
  protected readonly barRows = computed<ReportBarRow[]>(() => this.breakdownRows().map(row => ({
    label: row.label,
    value: row.count,
    tone: row.tone
  })));
  protected readonly rangeLabel = computed(() => formatReportRange(this.filters.range(), this.i18n.language()));
  protected readonly numberFormatter = (value: number): string => this.number(value);

  protected text(key: ReportsCopyKey): string {
    return REPORTS_COPY[this.i18n.language()][key];
  }

  protected updateStatus(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as 'all' | OrderStatus);
  }

  protected number(value: number): string {
    return formatReportNumber(value, this.i18n.language());
  }

  protected money(value: number): string {
    return formatReportMoney(value, this.i18n.language(), this.text('currencyUnit'));
  }

  protected percent(value: number): string {
    return formatReportPercent(value, 1, this.i18n.language());
  }

  private toneForStatus(status: OrderStatus): ReportBarTone {
    if (status === 'completed') {
      return 'positive';
    }
    if (status === 'cancelled' || status === 'refunded') {
      return 'danger';
    }
    return 'warning';
  }
}
