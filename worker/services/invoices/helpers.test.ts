import { DatabaseSync } from 'node:sqlite';

import { invoicesListQuerySchema } from '@shared/schemas';
import type { StoredInvoiceStatusType } from '@shared/types';
import { beforeEach, describe, expect, it } from 'vitest';

import { buildInvoicesOrderBy, buildInvoicesWhere } from './helpers';

interface InvoiceNumberInterface {
  number: string;
}

type InvoiceRowType = [
  number: string,
  status: StoredInvoiceStatusType,
  issueDate: string,
  dueDate: string,
  paidAt: string | null,
];

let sqlite = new DatabaseSync(':memory:');

const listNumbers = (query: Record<string, string> = {}) => {
  const parsedQuery = invoicesListQuerySchema.parse(query);
  const where = buildInvoicesWhere(parsedQuery);
  const rows = sqlite
    .prepare(`SELECT i.number FROM invoices AS i ${where.sql} ${buildInvoicesOrderBy(parsedQuery)}`)
    .all('ws_1', ...where.params) as InvoiceNumberInterface[];

  return rows.map((row) => row.number);
};

beforeEach(() => {
  sqlite = new DatabaseSync(':memory:');
  sqlite.exec(
    `CREATE TABLE invoices (workspace_id TEXT, number TEXT, status TEXT, issue_date TEXT,
      due_date TEXT, paid_at TEXT)`,
  );
  const insert = sqlite.prepare("INSERT INTO invoices VALUES ('ws_1', ?, ?, ?, ?, ?)");
  const rows: InvoiceRowType[] = [
    ['INV-999', 'paid', '2026-09-01', '2026-09-15', '2026-11-20T12:00:00Z'],
    ['INV-2001', 'paid', '2026-10-01', '2026-10-15', '2026-10-31T23:30:00Z'],
    ['INV-2002', 'sent', '2026-11-20', '2026-12-04', null],
    ['INV-2003', 'draft', '2026-11-21', '2026-12-05', null],
    ['INV-2004', 'sent', '2026-10-06', '2026-10-20', null],
    ['INV-2005', 'draft', '2026-11-22', '2026-12-06', null],
    ['INV-2006', 'paid', '2026-11-01', '2026-11-15', '2026-11-01T00:00:00Z'],
    ['INV-2007', 'sent', '2026-10-06', '2026-10-20', null],
    ['INV-2008', 'paid', '2026-11-02', '2026-11-16', '2026-11-20T12:00:00Z'],
  ];
  rows.forEach((row) => insert.run(...row));
});

describe('buildInvoicesWhere', () => {
  it('finds payments of the chosen days, both ends included', () => {
    expect(listNumbers({ paidFrom: '2026-11-01', paidTo: '2026-11-20' })).toEqual([
      'INV-2008',
      'INV-999',
      'INV-2006',
    ]);
    // Paid at 23:30 UTC on the last day.
    expect(listNumbers({ paidFrom: '2026-10-31', paidTo: '2026-10-31' })).toEqual(['INV-2001']);
  });

  it('takes one end of the range', () => {
    expect(listNumbers({ paidFrom: '2026-11-02' })).toEqual(['INV-2008', 'INV-999']);
    expect(listNumbers({ paidTo: '2026-11-01' })).toEqual(['INV-2006', 'INV-2001']);
  });

  it('combines the payment dates with the status', () => {
    expect(listNumbers({ paidFrom: '2026-11-02', status: 'paid' })).toHaveLength(2);
    expect(listNumbers({ paidFrom: '2026-11-02', status: 'sent,overdue' })).toEqual([]);
  });
});

describe('buildInvoicesOrderBy', () => {
  const unpaidFirst = [
    'INV-2004',
    'INV-2007',
    'INV-2002',
    'INV-2005',
    'INV-2003',
    'INV-2008',
    'INV-999',
    'INV-2006',
    'INV-2001',
  ];

  it('starts with unpaid invoices by due date, then drafts, then the latest payments', () => {
    expect(listNumbers()).toEqual(unpaidFirst);
  });

  it('has no direction for the default order', () => {
    expect(listNumbers({ sortOrder: 'asc' })).toEqual(unpaidFirst);
  });

  it('sorts by one column when asked', () => {
    expect(listNumbers({ sortBy: 'issueDate' })[0]).toBe('INV-2005');
    expect(listNumbers({ sortBy: 'dueDate', sortOrder: 'asc' })[0]).toBe('INV-999');
    expect(listNumbers({ sortBy: 'number', sortOrder: 'asc' })[0]).toBe('INV-999');
  });
});
