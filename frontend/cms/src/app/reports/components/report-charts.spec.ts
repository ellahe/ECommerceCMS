import { TestBed } from '@angular/core/testing';
import { ReportBarChart } from './report-bar-chart';
import { ReportTrendChart } from './report-trend-chart';

describe('Report charts', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('renders one bar per row and scales the widest bar to 100%', async () => {
    await TestBed.configureTestingModule({ imports: [ReportBarChart] }).compileComponents();
    const fixture = TestBed.createComponent(ReportBarChart);
    fixture.componentRef.setInput('rows', [
      { label: 'Alpha', value: 50, tone: 'positive' },
      { label: 'Beta', value: 25, tone: 'warning' }
    ]);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const bars = compiled.querySelectorAll<HTMLElement>('.bar-fill');

    expect(compiled.querySelectorAll('.bar-row')).toHaveLength(2);
    expect(bars[0].style.width).toBe('100%');
    expect(bars[1].style.width).toBe('50%');
    expect(bars[0].classList.contains('tone-positive')).toBe(true);
    expect(bars[1].classList.contains('tone-warning')).toBe(true);
  });

  it('renders nothing when there are no bar rows', async () => {
    await TestBed.configureTestingModule({ imports: [ReportBarChart] }).compileComponents();
    const fixture = TestBed.createComponent(ReportBarChart);
    fixture.componentRef.setInput('rows', []);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('.bar-chart')).toBeNull();
  });

  it('draws a line and area for every trend point', async () => {
    await TestBed.configureTestingModule({ imports: [ReportTrendChart] }).compileComponents();
    const fixture = TestBed.createComponent(ReportTrendChart);
    fixture.componentRef.setInput('points', [
      { label: 'Mon', value: 10 },
      { label: 'Tue', value: 30 },
      { label: 'Wed', value: 20 }
    ]);
    fixture.componentRef.setInput('formatValue', (value: number) => `${value} units`);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelectorAll('.trend-dot')).toHaveLength(3);
    expect(compiled.querySelector('.trend-line')?.getAttribute('points')).toContain(',');
    expect(compiled.querySelector('.trend-area')?.getAttribute('d')).toContain('L');
    expect(compiled.textContent).toContain('Mon');
  });

  it('renders nothing when there are no trend points', async () => {
    await TestBed.configureTestingModule({ imports: [ReportTrendChart] }).compileComponents();
    const fixture = TestBed.createComponent(ReportTrendChart);
    fixture.componentRef.setInput('points', []);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('.trend-chart')).toBeNull();
  });
});
