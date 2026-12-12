import type { AdminLanguage } from '../navigation/admin-menu.config';
import type { ReportDateRange } from './report.models';

export const REPORT_LOCALES: Record<AdminLanguage, string> = {
  en: 'en-US',
  fa: 'fa-IR',
  de: 'de-DE',
  ar: 'ar-SA'
};

export function reportLocale(language: AdminLanguage): string {
  return REPORT_LOCALES[language];
}

export function formatReportNumber(value: number, language: AdminLanguage): string {
  return new Intl.NumberFormat(reportLocale(language), { maximumFractionDigits: 0 }).format(value);
}

export function formatReportMoney(value: number, language: AdminLanguage, unit: string): string {
  return `${formatReportNumber(value, language)} ${unit}`;
}

export function formatReportDate(value: string, language: AdminLanguage): string {
  return new Intl.DateTimeFormat(reportLocale(language), {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(new Date(`${value}T00:00:00.000Z`));
}

export function formatReportRange(range: ReportDateRange, language: AdminLanguage): string {
  return `${formatReportDate(range.start, language)} – ${formatReportDate(range.end, language)}`;
}

export function formatReportPercent(value: number, total: number, language: AdminLanguage): string {
  if (!total) {
    return formatReportNumber(0, language);
  }
  return `${new Intl.NumberFormat(reportLocale(language), { maximumFractionDigits: 1 }).format((value / total) * 100)}%`;
}
