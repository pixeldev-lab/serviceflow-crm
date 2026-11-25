import { DatabaseSync } from 'node:sqlite';

import { beforeEach, describe, expect, it } from 'vitest';

import initialMigration from '../../migrations/0001_initial_schema.sql?raw';

import { DASHBOARD_REVENUE_BY_CATEGORY_SQL } from './constants';

interface PlanRowInterface {
  detail: string;
}

type LineType = [serviceId: string, quantity: number, unitPriceCents: number];

const SINCE = '2026-06-01';

let sqlite = new DatabaseSync(':memory:');

const addService = (workspaceId: string, id: string, category: string) => {
  sqlite
    .prepare("INSERT INTO services VALUES (?, ?, ?, ?, '', 'visit', 100, 60, NULL, 1)")
    .run(workspaceId, id, id, category);
};

/** The total is the subtotal with 10% tax. */
const addInvoice = (workspaceId: string, id: string, paidAt: string | null, lines: LineType[]) => {
  const subtotal = lines.reduce((sum, [, quantity, price]) => sum + quantity * price, 0);
  const lineItems = lines.map(([serviceId, quantity, unitPriceCents]) => ({
    serviceId,
    quantity,
    unitPriceCents,
  }));

  sqlite
    .prepare(
      `INSERT INTO invoices (workspace_id, id, number, job_id, client_id, issue_date, due_date,
         line_items, subtotal_cents, tax_cents, total_cents, status, paid_at, created_at)
       VALUES (?, ?, ?, 'job', 'cli', '2026-06-01', '2026-06-15', ?, ?, ?, ?, ?, ?, '2026-06-01')`,
    )
    .run(
      workspaceId,
      id,
      id,
      JSON.stringify(lineItems),
      subtotal,
      subtotal * 0.1,
      subtotal * 1.1,
      paidAt ? 'paid' : 'sent',
      paidAt,
    );
};

beforeEach(() => {
  sqlite = new DatabaseSync(':memory:');
  // Only invoices and services matter here; their parents are not inserted.
  sqlite.exec(`PRAGMA foreign_keys = OFF; ${initialMigration}`);
});

describe('DASHBOARD_REVENUE_BY_CATEGORY_SQL', () => {
  it('sums the lines of invoices paid since the date, with their share of the tax', () => {
    addService('ws_1', 'svc_mowing', 'lawn_care');
    addService('ws_1', 'svc_seeding', 'lawn_care');
    addService('ws_1', 'svc_tree', 'tree_care');
    addService('ws_2', 'svc_mowing', 'seasonal');
    addInvoice('ws_1', 'inv_1', '2026-06-01T00:00:00Z', [
      ['svc_mowing', 2, 1000],
      ['svc_tree', 1, 3000],
    ]);
    addInvoice('ws_1', 'inv_2', '2026-07-10T09:00:00Z', [['svc_seeding', 1, 500]]);
    addInvoice('ws_1', 'inv_before', '2026-05-31T23:59:00Z', [['svc_tree', 1, 9000]]);
    addInvoice('ws_1', 'inv_unpaid', null, [['svc_tree', 1, 9000]]);
    addInvoice('ws_2', 'inv_other', '2026-07-01T09:00:00Z', [['svc_mowing', 1, 9000]]);

    const rows = sqlite.prepare(DASHBOARD_REVENUE_BY_CATEGORY_SQL).all('ws_1', SINCE);

    // SQLite rows have no prototype.
    expect(rows.map((row) => ({ ...(row as object) }))).toEqual([
      { category: 'lawn_care', amount_cents: 2750 },
      { category: 'tree_care', amount_cents: 3300 },
    ]);
  });

  it('looks services up by id instead of reading the catalog for every invoice', () => {
    const plan = sqlite
      .prepare(`EXPLAIN QUERY PLAN ${DASHBOARD_REVENUE_BY_CATEGORY_SQL}`)
      .all('ws_1', SINCE) as PlanRowInterface[];

    expect(plan.map((row) => row.detail)).toContainEqual(
      expect.stringMatching(/^SEARCH s .*\(workspace_id=\? AND id=\?\)/),
    );
  });
});
