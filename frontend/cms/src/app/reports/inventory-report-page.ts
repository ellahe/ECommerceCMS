import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminLanguageService } from '../admin-language.service';
import { ReportBarChart, type ReportBarRow, type ReportBarTone } from './components/report-bar-chart';
import { ReportFilterState } from './report-filter';
import { formatReportMoney, formatReportNumber, formatReportRange } from './report-format';
import { REPORTS_COPY, type ReportsCopyKey } from './reports.copy';
import { ReportsService } from './reports.service';
import type { InventoryStatus, ReportPeriod } from './report.models';

@Component({
  selector: 'app-inventory-report-page',
  standalone: true,
  imports: [RouterLink, ReportBarChart],
  templateUrl: './inventory-report-page.html',
  styleUrls: ['./report-shared.css', './report-widgets.css']
})
export class InventoryReportPage {
  protected readonly i18n = inject(AdminLanguageService);
  private readonly reports = inject(ReportsService);
  protected readonly filters = new ReportFilterState();
  protected readonly warehouseId = signal('all');
  protected readonly warehouses = this.reports.warehouses;
  protected readonly presets: readonly { key: ReportPeriod; label: ReportsCopyKey }[] = [
    { key: '7d', label: 'preset7d' },
    { key: '30d', label: 'preset30d' },
    { key: '90d', label: 'preset90d' },
    { key: 'year', label: 'presetYear' }
  ];

  protected readonly summary = computed(() => this.reports.inventorySummary(this.filters.range(), this.warehouseId()));
  protected readonly lowStockRows = computed(() => this.summary().rows.filter(row => row.status !== 'in-stock'));
  protected readonly kpis = computed(() => [
    { key: 'units', label: this.text('totalUnits'), value: this.number(this.summary().totalUnits) },
    { key: 'value', label: this.text('inventoryValue'), value: this.money(this.summary().totalValue) },
    { key: 'low', label: this.text('lowStockCount'), value: this.number(this.summary().lowStockCount) },
    { key: 'out', label: this.text('outOfStockCount'), value: this.number(this.summary().outOfStockCount) }
  ]);
  protected readonly statusRows = computed<ReportBarRow[]>(() => {
    const rows = this.summary().rows;
    const units = (status: InventoryStatus) => rows.filter(row => row.status === status).reduce((sum, row) => sum + row.quantity, 0);
    return [
      { label: this.text('inStock'), value: units('in-stock'), tone: 'positive' },
      { label: this.text('lowStock'), value: units('low-stock'), tone: 'warning' },
      { label: this.text('outOfStock'), value: units('out-of-stock'), tone: 'danger' }
    ];
  });
  protected readonly warehouseRows = computed<ReportBarRow[]>(() => this.summary().warehouses.map(row => ({
    label: this.warehouseName(row.warehouseId),
    value: row.units,
    tone: 'neutral' satisfies ReportBarTone
  })));
  protected readonly rangeLabel = computed(() => formatReportRange(this.filters.range(), this.i18n.language()));
  protected readonly numberFormatter = (value: number): string => this.number(value);

  protected text(key: ReportsCopyKey): string {
    return REPORTS_COPY[this.i18n.language()][key];
  }

  protected updateWarehouse(event: Event): void {
    this.warehouseId.set((event.target as HTMLSelectElement).value);
  }

  protected number(value: number): string {
    return formatReportNumber(value, this.i18n.language());
  }

  protected money(value: number): string {
    return formatReportMoney(value, this.i18n.language(), this.text('currencyUnit'));
  }

  protected warehouseName(id: string | null): string {
    const warehouse = this.reports.warehouses.find(candidate => candidate.id === id);
    return warehouse?.name[this.i18n.language()] ?? id ?? '—';
  }

  protected statusLabel(status: InventoryStatus): string {
    return this.text(status === 'in-stock' ? 'inStock' : status === 'low-stock' ? 'lowStock' : 'outOfStock');
  }

}
