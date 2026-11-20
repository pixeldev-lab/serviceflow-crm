import { describe, expect, it } from 'vitest';

import { csvResponse, toCsv, toCsvAmount, toCsvCell, toEnumLabel } from './csv';
import type { CsvColumnInterface } from './types';

interface RowInterface {
  name: string;
  amount: number;
}

const COLUMNS: CsvColumnInterface<RowInterface>[] = [
  { header: 'Name', value: (row) => row.name },
  { header: 'Amount (USD)', value: (row) => toCsvAmount(row.amount) },
];

describe('toCsvCell', () => {
  it('keeps plain text and numbers as they are', () => {
    expect(toCsvCell('Aaron Brennan')).toBe('Aaron Brennan');
    expect(toCsvCell(1001)).toBe('1001');
    expect(toCsvCell('-12.50')).toBe('-12.50');
    expect(toCsvCell(null)).toBe('');
  });

  it('quotes cells with commas, quotes and line breaks', () => {
    expect(toCsvCell('Oak, Elm')).toBe('"Oak, Elm"');
    expect(toCsvCell('The "Green" Co')).toBe('"The ""Green"" Co"');
    expect(toCsvCell('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
  });

  it('neutralises text that a spreadsheet would run as a formula', () => {
    expect(toCsvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(toCsvCell('+1 555')).toBe("'+1 555");
    expect(toCsvCell('@sum')).toBe("'@sum");
  });
});

describe('toCsv', () => {
  it('writes a header and one CRLF line per row', () => {
    expect(
      toCsv(COLUMNS, [
        { name: 'Oak Street HOA', amount: 123450 },
        { name: 'Brennan, Aaron', amount: 5 },
      ]),
    ).toBe('Name,Amount (USD)\r\nOak Street HOA,1234.50\r\n"Brennan, Aaron",0.05\r\n');
  });

  it('writes only the header when there are no rows', () => {
    expect(toCsv(COLUMNS, [])).toBe('Name,Amount (USD)\r\n');
  });
});

describe('toEnumLabel', () => {
  it('turns enum values into labels', () => {
    expect(toEnumLabel('in_progress')).toBe('In progress');
    expect(toEnumLabel('overdue')).toBe('Overdue');
  });
});

describe('csvResponse', () => {
  it('sends a UTF-8 attachment with a BOM', async () => {
    const response = csvResponse('jobs-2026-11-19.csv', 'Name\r\n');

    expect(response.headers.get('Content-Type')).toBe('text/csv; charset=utf-8');
    expect(response.headers.get('Content-Disposition')).toBe(
      'attachment; filename="jobs-2026-11-19.csv"',
    );
    expect(new Uint8Array(await response.arrayBuffer()).slice(0, 3)).toEqual(
      new Uint8Array([0xef, 0xbb, 0xbf]),
    );
  });
});
