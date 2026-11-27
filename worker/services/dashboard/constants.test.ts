import { DatabaseSync } from 'node:sqlite';

import { beforeEach, describe, expect, it } from 'vitest';

import initialMigration from '../../migrations/0001_initial_schema.sql?raw';

import {
  DASHBOARD_INVOICE_KPIS_SQL,
  DASHBOARD_JOB_KPIS_SQL,
  DASHBOARD_REVENUE_BY_CATEGORY_SQL,
} from './constants';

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

const TODAY = '2026-11-27';

const addJob = (
  workspaceId: string,
  id: string,
  status: string,
  scheduledDate: string,
  crewId: string | null,
) => {
  sqlite
    .prepare(
      `INSERT INTO jobs (workspace_id, id, number, client_id, property_id, crew_id, title,
         scheduled_date, start_time, duration_minutes, status, priority, total_cents, created_at,
         updated_at)
       VALUES (?, ?, 1, 'cli', 'prop', ?, 'Job', ?, '09:00', 60, ?, 'low', 1000, ?, ?)`,
    )
    .run(workspaceId, id, crewId, scheduledDate, status, TODAY, TODAY);
};

const addJobInvoice = (
  workspaceId: string,
  id: string,
  jobId: string,
  status: string,
  dueDate: string,
) => {
  sqlite
    .prepare(
      `INSERT INTO invoices (workspace_id, id, number, job_id, client_id, issue_date, due_date,
         line_items, subtotal_cents, tax_cents, total_cents, status, paid_at, created_at)
       VALUES (?, ?, ?, ?, 'cli', '2026-10-01', ?, '[]', 1000, 0, 1000, ?, NULL, '2026-10-01')`,
    )
    .run(workspaceId, id, id, jobId, dueDate, status);
};

const runJobKpis = () =>
  sqlite
    .prepare(DASHBOARD_JOB_KPIS_SQL)
    .get('ws_1', TODAY, TODAY, TODAY, TODAY, '2026-11-01', '2026-11-30', TODAY) as Record<
    string,
    unknown
  >;

describe('DASHBOARD_JOB_KPIS_SQL attention counts', () => {
  it('counts completed jobs without an invoice; a draft counts as an invoice', () => {
    addJob('ws_1', 'job_billed', 'completed', '2026-11-20', 'crew');
    addJob('ws_1', 'job_draft', 'completed', '2026-11-21', 'crew');
    addJob('ws_1', 'job_open', 'completed', '2026-11-22', 'crew');
    addJob('ws_1', 'job_cancelled', 'cancelled', '2026-11-22', 'crew');
    addJob('ws_2', 'job_other', 'completed', '2026-11-22', 'crew');
    addJobInvoice('ws_1', 'inv_1', 'job_billed', 'paid', '2026-11-30');
    addJobInvoice('ws_1', 'inv_2', 'job_draft', 'draft', '2026-11-30');
    // Same job id in another workspace: its invoice must not count here.
    addJobInvoice('ws_2', 'inv_3', 'job_open', 'paid', '2026-11-30');

    expect(runJobKpis().uninvoiced_count).toBe(1);
  });

  it('counts open jobs dated before today and the earliest date of jobs without a crew', () => {
    addJob('ws_1', 'job_past_new', 'new', '2026-11-26', null);
    addJob('ws_1', 'job_past_progress', 'in_progress', '2026-11-20', 'crew');
    addJob('ws_1', 'job_today', 'scheduled', TODAY, 'crew');
    addJob('ws_1', 'job_past_done', 'completed', '2026-11-19', null);
    addJob('ws_1', 'job_later', 'new', '2026-12-03', null);
    addJob('ws_2', 'job_other', 'new', '2026-11-01', null);

    const row = runJobKpis();

    expect(row.past_open_count).toBe(2);
    expect(row.open_unassigned_count).toBe(2);
    expect(row.earliest_unassigned_date).toBe('2026-11-26');
  });

  it('reads the invoices once instead of once per job', () => {
    const plan = sqlite
      .prepare(`EXPLAIN QUERY PLAN ${DASHBOARD_JOB_KPIS_SQL}`)
      .all(
        'ws_1',
        TODAY,
        TODAY,
        TODAY,
        TODAY,
        '2026-11-01',
        '2026-11-30',
        TODAY,
      ) as PlanRowInterface[];

    expect(plan.map((row) => row.detail)).not.toContainEqual(expect.stringMatching(/CORRELATED/));
  });
});

describe('DASHBOARD_INVOICE_KPIS_SQL attention fields', () => {
  it('finds the oldest overdue due date and counts drafts', () => {
    addJobInvoice('ws_1', 'inv_old', 'job_1', 'sent', '2026-06-26');
    addJobInvoice('ws_1', 'inv_new', 'job_2', 'sent', '2026-10-06');
    addJobInvoice('ws_1', 'inv_paid', 'job_3', 'paid', '2026-01-01');
    addJobInvoice('ws_1', 'inv_draft', 'job_4', 'draft', '2026-01-01');
    addJobInvoice('ws_2', 'inv_other', 'job_5', 'sent', '2026-01-01');

    const row = sqlite
      .prepare(DASHBOARD_INVOICE_KPIS_SQL)
      .get('ws_1', TODAY, TODAY, TODAY, TODAY) as Record<string, unknown>;

    expect(row.overdue_count).toBe(2);
    expect(row.oldest_overdue_due_date).toBe('2026-06-26');
    expect(row.draft_count).toBe(1);
  });

  it('has no overdue date when nothing is overdue', () => {
    const row = sqlite
      .prepare(DASHBOARD_INVOICE_KPIS_SQL)
      .get('ws_1', TODAY, TODAY, TODAY, TODAY) as Record<string, unknown>;

    expect(row.oldest_overdue_due_date).toBeNull();
    expect(row.draft_count).toBe(0);
  });
});
