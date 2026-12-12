import { computed, signal } from '@angular/core';
import { resolveReportRange } from './report-dates';
import type { ReportDateRange, ReportPeriod } from './report.models';

export class ReportFilterState {
  readonly period = signal<ReportPeriod>('30d');
  readonly range = computed<ReportDateRange>(() => resolveReportRange(this.period()));

  setPeriod(period: ReportPeriod): void {
    this.period.set(period);
  }

  updatePeriod(event: Event): void {
    this.setPeriod((event.target as HTMLSelectElement).value as ReportPeriod);
  }
}
