import { Component, computed, input } from '@angular/core';

export interface ReportTrendPoint {
  label: string;
  value: number;
}

@Component({
  selector: 'app-report-trend-chart',
  standalone: true,
  templateUrl: './report-trend-chart.html',
  styleUrl: './report-trend-chart.css'
})
export class ReportTrendChart {
  readonly points = input.required<readonly ReportTrendPoint[]>();
  readonly ariaLabel = input('Trend chart');
  readonly formatValue = input<(value: number) => string>(value => String(value));

  protected readonly width = 640;
  protected readonly height = 190;
  private readonly padX = 18;
  private readonly padY = 18;

  protected readonly chart = computed(() => {
    const points = this.points();
    const max = Math.max(1, ...points.map(point => point.value));
    const innerWidth = this.width - this.padX * 2;
    const innerHeight = this.height - this.padY * 2;
    const coords = points.map((point, index) => ({
      ...point,
      x: this.padX + (points.length === 1 ? innerWidth / 2 : (index * innerWidth) / (points.length - 1)),
      y: this.padY + innerHeight - (point.value / max) * innerHeight
    }));
    const line = coords.map(coord => `${coord.x},${coord.y}`).join(' ');
    const baseline = this.height - this.padY;
    const area = coords.length
      ? `M ${coords[0].x} ${baseline} L ${coords.map(coord => `${coord.x} ${coord.y}`).join(' L ')} L ${coords[coords.length - 1].x} ${baseline} Z`
      : '';
    const labelIndices = points.length <= 8
      ? points.map((_, index) => index)
      : [0, Math.floor((points.length - 1) / 2), points.length - 1];
    return { coords, line, area, max, labelIndices };
  });

  protected labelAt(index: number): string {
    return this.points()[index]?.label ?? '';
  }
}
