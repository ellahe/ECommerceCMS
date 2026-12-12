import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminLanguageService } from '../admin-language.service';
import { ReportBarChart, type ReportBarRow } from './components/report-bar-chart';
import { ReportTrendChart } from './components/report-trend-chart';
import { ReportFilterState } from './report-filter';
import { formatReportDate, formatReportMoney, formatReportNumber, formatReportRange } from './report-format';
import { REPORTS_COPY, type ReportsCopyKey } from './reports.copy';
import { ReportsService } from './reports.service';
import type { ReportPeriod } from './report.models';

@Component({
  selector: 'app-customers-report-page',
  standalone: true,
  imports: [RouterLink, ReportBarChart, ReportTrendChart],
  templateUrl: './customers-report-page.html',
  styleUrls: ['./report-shared.css', './report-widgets.css']
})
export class CustomersReportPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly reports = inject(ReportsService);
  protected readonly filters = new ReportFilterState();
  protected readonly groupId = signal('all');
  protected readonly groups = this.reports.customerGroups;
  protected readonly presets: readonly { key: ReportPeriod; label: ReportsCopyKey }[] = [
    { key: '7d', label: 'preset7d' },
    { key: '30d', label: 'preset30d' },
    { key: '90d', label: 'preset90d' },
    { key: 'year', label: 'presetYear' }
  ];

  protected readonly summary = computed(() => this.reports.customerSummary(this.filters.range(), this.groupId()));
  protected readonly rows = computed(() => this.reports.customerPerformance(this.filters.range(), this.groupId()));
  protected readonly growth = computed(() => this.reports.customerGrowth(this.filters.range(), this.groupId()));
  protected readonly topCustomers = computed(() => this.rows().slice(0, 8));
  protected readonly kpis = computed(() => [
    { key: 'unique', label: this.text('uniqueCustomers'), value: this.number(this.summary().uniqueCustomers) },
    { key: 'new', label: this.text('newCustomers'), value: this.number(this.summary().newCustomers) },
    { key: 'returning', label: this.text('returningCustomers'), value: this.number(this.summary().returningCustomers) }
  ]);
  protected readonly trendPoints = computed(() => this.growth().map(bucket => ({
    label: this.date(bucket.start),
    value: bucket.newCustomers
  })));
  protected readonly growthRows = computed(() => this.growth().map(bucket => ({
    ...bucket,
    label: this.date(bucket.start)
  })));
  protected readonly barRows = computed<ReportBarRow[]>(() => this.topCustomers()
    .filter(row => row.value > 0)
    .slice(0, 6)
    .map(row => ({ label: row.name, value: row.value, tone: 'neutral' })));
  protected readonly rangeLabel = computed(() => formatReportRange(this.filters.range(), this.i18n.language()));
  protected readonly numberFormatter = (value: number): string => this.number(value);
  protected readonly moneyFormatter = (value: number): string => this.money(value);

  protected text(key: ReportsCopyKey): string {
    return REPORTS_COPY[this.i18n.language()][key];
  }

  protected updateGroup(event: Event): void {
    this.groupId.set((event.target as HTMLSelectElement).value);
  }

  protected number(value: number): string {
    return formatReportNumber(value, this.i18n.language());
  }

  protected money(value: number): string {
    return formatReportMoney(value, this.i18n.language(), this.text('currencyUnit'));
  }

  protected date(value: string): string {
    return formatReportDate(value, this.i18n.language());
  }

  protected typeLabel(isNew: boolean): string {
    return this.text(isNew ? 'newLabel' : 'returningLabel');
  }
}
