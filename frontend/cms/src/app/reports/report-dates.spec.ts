import { addDays, buildReportBuckets, daysBetween, resolveReportRange } from './report-dates';

describe('report dates', () => {
  it('resolves all preset ranges relative to the supplied end date', () => {
    expect(resolveReportRange('7d', '2026-05-10')).toEqual({ start: '2026-05-04', end: '2026-05-10' });
    expect(resolveReportRange('30d', '2026-05-10')).toEqual({ start: '2026-04-11', end: '2026-05-10' });
    expect(resolveReportRange('90d', '2026-05-10')).toEqual({ start: '2026-02-10', end: '2026-05-10' });
    expect(resolveReportRange('year', '2026-05-10')).toEqual({ start: '2026-01-01', end: '2026-05-10' });
  });

  it('adds days across month boundaries and counts inclusive days', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(daysBetween('2026-05-04', '2026-05-10')).toBe(7);
  });

  it('builds daily buckets for short ranges without gaps or overlaps', () => {
    const range = resolveReportRange('7d', '2026-05-10');
    const buckets = buildReportBuckets(range);

    expect(buckets).toHaveLength(7);
    expect(buckets.every(bucket => bucket.granularity === 'day')).toBe(true);
    expect(buckets[0].start).toBe(range.start);
    expect(buckets[buckets.length - 1].end).toBe(range.end);
    for (let index = 1; index < buckets.length; index += 1) {
      expect(buckets[index].start).toBe(addDays(buckets[index - 1].end, 1));
    }
  });

  it('builds weekly buckets for medium ranges', () => {
    const range = resolveReportRange('90d', '2026-05-10');
    const buckets = buildReportBuckets(range);

    expect(buckets).toHaveLength(13);
    expect(buckets.every(bucket => bucket.granularity === 'week')).toBe(true);
    expect(buckets[0].start).toBe(range.start);
    expect(buckets[buckets.length - 1].end).toBe(range.end);
    expect(buckets[buckets.length - 1].start).toBe('2026-05-05');
  });

  it('builds monthly buckets for long ranges', () => {
    const buckets = buildReportBuckets({ start: '2025-10-15', end: '2026-02-10' });

    expect(buckets.map(bucket => bucket.key)).toEqual(['2025-10-01', '2025-11-01', '2025-12-01', '2026-01-01', '2026-02-01']);
    expect(buckets.every(bucket => bucket.granularity === 'month')).toBe(true);
    expect(buckets[0].start).toBe('2025-10-15');
    expect(buckets[buckets.length - 1].end).toBe('2026-02-10');
  });
});
