import type { AdminLanguage } from '../navigation/admin-menu.config';
import { formatReportDate, reportLocale } from './report-format';
import type { ReportBucket } from './report.models';

export function reportBucketLabel(bucket: ReportBucket, language: AdminLanguage): string {
  if (bucket.granularity === 'month') {
    return new Intl.DateTimeFormat(reportLocale(language), {
      year: 'numeric',
      month: 'short'
    }).format(new Date(`${bucket.start}T00:00:00.000Z`));
  }
  return formatReportDate(bucket.start, language);
}
