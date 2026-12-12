import { Component, computed, input } from '@angular/core';

export type ReportBarTone = 'positive' | 'neutral' | 'warning' | 'danger';

export interface ReportBarRow {
  label: string;
  value: number;
  tone?: ReportBarTone;
}

@Component({
  selector: 'app-report-bar-chart',
  standalone: true,
  templateUrl: './report-bar-chart.html',
  styleUrl: './report-bar-chart.css'
})
export class ReportBarChart {
  readonly rows = input.required<readonly ReportBarRow[]>();
  readonly ariaLabel = input('Distribution chart');
  readonly formatValue = input<(value: number) => string>(value => String(value));

  protected readonly max = computed(() => Math.max(1, ...this.rows().map(row => row.value)));

  protected widthFor(value: number): number {
    return Math.max(0, Math.min(100, (value / this.max()) * 100));
  }

  protected tone(row: ReportBarRow): string {
    return `bar-fill tone-${row.tone ?? 'neutral'}`;
  }
}
