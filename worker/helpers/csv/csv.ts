import { getTodayUtc } from '@shared/helpers';

import {
  CSV_BOM,
  CSV_LINE_BREAK,
  FORMULA_PREFIXES,
  PLAIN_NUMBER_PATTERN,
  QUOTED_CHARACTERS_PATTERN,
} from './constants';
import type { CsvColumnInterface, CsvValueType } from './types';

/**
 * One CSV cell: quoted when it holds a quote, comma or line break; text that a spreadsheet would
 * run as a formula gets a leading apostrophe (CSV injection), plain numbers stay as they are.
 */
export const toCsvCell = (value: CsvValueType): string => {
  if (value === null) {
    return '';
  }

  let text = String(value);

  if (
    typeof value === 'string' &&
    !PLAIN_NUMBER_PATTERN.test(text) &&
    FORMULA_PREFIXES.some((prefix) => text.startsWith(prefix))
  ) {
    text = `'${text}`;
  }

  return QUOTED_CHARACTERS_PATTERN.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export const toCsv = <RowType>(columns: CsvColumnInterface<RowType>[], rows: RowType[]): string =>
  [
    columns.map((column) => toCsvCell(column.header)),
    ...rows.map((row) => columns.map((column) => toCsvCell(column.value(row)))),
  ]
    .map((cells) => cells.join(','))
    .join(CSV_LINE_BREAK)
    .concat(CSV_LINE_BREAK);

/** Cents as a plain decimal amount ("1234.50") that spreadsheets read as a number. */
export const toCsvAmount = (cents: number): string => (cents / 100).toFixed(2);

/** `in_progress` → `In progress`; the UI labels of every enum follow this rule. */
export const toEnumLabel = (value: string): string => {
  const text = value.replaceAll('_', ' ');

  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** `jobs` → `jobs-2026-11-19.csv`. */
export const buildCsvFileName = (name: string): string => `${name}-${getTodayUtc()}.csv`;

export const csvResponse = (fileName: string, csv: string): Response =>
  new Response(`${CSV_BOM}${csv}`, {
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${fileName}"`,
    },
  });
