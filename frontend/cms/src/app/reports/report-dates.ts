import type { ReportBucket, ReportDateRange, ReportGranularity, ReportPeriod } from './report.models';

export const REPORT_DAY_MS = 86_400_000;

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function todayIsoDate(reference = new Date()): string {
  return toIsoDate(new Date(Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), reference.getUTCDate())));
}

export function parseIsoDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function addDays(value: string, days: number): string {
  return toIsoDate(new Date(parseIsoDate(value).getTime() + days * REPORT_DAY_MS));
}

export function daysBetween(start: string, end: string): number {
  return Math.round((parseIsoDate(end).getTime() - parseIsoDate(start).getTime()) / REPORT_DAY_MS) + 1;
}

export function resolveReportRange(period: ReportPeriod, end = todayIsoDate()): ReportDateRange {
  if (period === 'year') {
    return { start: `${end.slice(0, 4)}-01-01`, end };
  }
  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
  return { start: addDays(end, -(days - 1)), end };
}

const monthStart = (year: number, month: number): string => `${year}-${String(month + 1).padStart(2, '0')}-01`;

const monthEnd = (year: number, month: number): string => {
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
};

export function buildReportBuckets(range: ReportDateRange): ReportBucket[] {
  const days = daysBetween(range.start, range.end);
  if (days <= 31) {
    return buildBuckets(range, 'day');
  }
  if (days <= 100) {
    return buildBuckets(range, 'week');
  }
  return buildMonthlyBuckets(range);
}

function buildBuckets(range: ReportDateRange, granularity: Exclude<ReportGranularity, 'month'>): ReportBucket[] {
  const step = granularity === 'day' ? 1 : 7;
  const buckets: ReportBucket[] = [];
  let start = range.start;
  while (start <= range.end) {
    const rawEnd = addDays(start, step - 1);
    const end = rawEnd > range.end ? range.end : rawEnd;
    buckets.push({ key: start, start, end, granularity });
    start = addDays(start, step);
  }
  return buckets;
}

function buildMonthlyBuckets(range: ReportDateRange): ReportBucket[] {
  const startDate = parseIsoDate(range.start);
  const endDate = parseIsoDate(range.end);
  const buckets: ReportBucket[] = [];
  let year = startDate.getUTCFullYear();
  let month = startDate.getUTCMonth();
  while (year < endDate.getUTCFullYear() || (year === endDate.getUTCFullYear() && month <= endDate.getUTCMonth())) {
    const first = monthStart(year, month);
    const last = monthEnd(year, month);
    const start = first < range.start ? range.start : first;
    const end = last > range.end ? range.end : last;
    buckets.push({ key: first, start, end, granularity: 'month' });
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }
  return buckets;
}
