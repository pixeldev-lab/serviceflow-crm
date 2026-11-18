import { type SearchParamsRecordType, toSearchParams } from '@shared/helpers';

const COMPACT_MONEY_FORMAT = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const WHOLE_MONEY_FORMAT = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/** 1250000 cents → "$12.5K" (chart axes). */
export const formatCompactMoney = (cents: number): string =>
  COMPACT_MONEY_FORMAT.format(cents / 100);

/** 1249950 cents → "$12,500" (chart totals, where cents are noise). */
export const formatWholeMoney = (cents: number): string => WHOLE_MONEY_FORMAT.format(cents / 100);

/** Relative change in percent, rounded; `null` when there is nothing to compare with. */
export const getPercentChange = (current: number, previous: number): number | null =>
  previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;

/** Share in percent of a total, rounded; 0 for an empty total. */
export const getShare = (value: number, total: number): number =>
  total > 0 ? Math.round((value / total) * 100) : 0;

/** A list page with filters in the URL, as the list query schemas parse them. */
export const buildListPath = (path: string, params: SearchParamsRecordType): string =>
  `${path}?${toSearchParams(params).toString()}`;

const MONTH_SHORT_FORMAT = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });

const MONTH_LONG_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const toMonthDate = (month: string): Date => new Date(`${month}-01T00:00:00Z`);

/** "2026-11" → "Nov". */
export const formatMonthShort = (month: string): string =>
  MONTH_SHORT_FORMAT.format(toMonthDate(month));

/** "2026-11" → "November 2026". */
export const formatMonthLong = (month: string): string =>
  MONTH_LONG_FORMAT.format(toMonthDate(month));

/** `useId` values contain characters that break `url(#id)` references in SVG. */
export const toSvgId = (id: string): string => id.replace(/[^a-zA-Z0-9_-]/g, '');
