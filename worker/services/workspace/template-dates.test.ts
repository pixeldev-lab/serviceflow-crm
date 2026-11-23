import { DatabaseSync } from 'node:sqlite';

import { addDays } from '@shared/helpers';
import { beforeEach, describe, expect, it } from 'vitest';

import initialMigration from '../../migrations/0001_initial_schema.sql?raw';
import sentAtMigration from '../../migrations/0002_invoice_sent_at.sql?raw';
import noteMigration from '../../migrations/0003_invoice_note.sql?raw';

import { CLONE_TEMPLATE_STATEMENTS } from './constants';
import { templateDateSql, templateDateTimeSql } from './template-dates';

const MONDAY = '2026-11-23';
const WEEK = Array.from({ length: 7 }, (_, index) => addDays(MONDAY, index));
const SATURDAY = '2026-11-28';
const SUNDAY = '2026-11-29';

const isWeekend = (date: string) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay());

/** The slow way: walks over the calendar and counts the working days. */
const walk = (today: string, day: number): string => {
  const step = Math.sign(day);
  let date = today;

  for (let left = Math.abs(day); left > 0;) {
    date = addDays(date, step);
    left -= isWeekend(date) ? 0 : 1;
  }

  return date;
};

let sqlite = new DatabaseSync(':memory:');

/** One value of a `SELECT` with ?1 = an offset (bound numbers are REAL, columns INTEGER), ?2 = today. */
const select = (sql: string, offset: number | null, today: string) =>
  (
    sqlite
      .prepare(`SELECT ${sql} AS value FROM (SELECT CAST(?1 AS INTEGER) AS offset_value)`)
      .get(offset, today) as {
      value: string | null;
    }
  ).value;

beforeEach(() => {
  sqlite = new DatabaseSync(':memory:');
});

describe('templateDateSql', () => {
  it.each(WEEK)('counts working days from %s in both directions', (today) => {
    for (let day = -700; day <= 20; day += 1) {
      expect(select(templateDateSql('offset_value'), day, today)).toBe(walk(today, day));
    }
  });

  it('keeps today on a weekend and puts its neighbours on Friday and Monday', () => {
    for (const today of [SATURDAY, SUNDAY]) {
      expect([-1, 0, 1].map((day) => select(templateDateSql('offset_value'), day, today))).toEqual([
        '2026-11-27',
        today,
        '2026-11-30',
      ]);
    }
  });

  it('crosses the year', () => {
    expect(select(templateDateSql('offset_value'), 3, '2026-12-30')).toBe('2027-01-04');
    expect(select(templateDateSql('offset_value'), -3, '2027-01-04')).toBe('2026-12-30');
  });
});

describe('templateDateTimeSql', () => {
  it.each([
    [0, '2026-11-23T00:00:00Z'],
    [8 * 60 + 5, '2026-11-23T08:05:00Z'],
    // One minute before Monday is Friday night, not Sunday.
    [-1, '2026-11-20T23:59:00Z'],
    [-1440, '2026-11-20T00:00:00Z'],
    [-5 * 1440 + 9 * 60, '2026-11-16T09:00:00Z'],
  ])('turns minute %i into %s', (minute, expected) => {
    expect(select(templateDateTimeSql('offset_value'), minute, MONDAY)).toBe(expected);
  });

  it('keeps NULL', () => {
    expect(select(templateDateTimeSql('offset_value'), null, MONDAY)).toBeNull();
  });
});

describe('CLONE_TEMPLATE_STATEMENTS', () => {
  const clone = (today: string) => {
    for (const sql of CLONE_TEMPLATE_STATEMENTS) {
      const statement = sqlite.prepare(sql);

      if (sql.includes('?2')) {
        statement.run('ws_1', today);
      } else {
        statement.run('ws_1');
      }
    }
  };

  beforeEach(() => {
    sqlite.exec([initialMigration, sentAtMigration, noteMigration].join('\n'));
    sqlite.exec(`
      INSERT INTO workspaces VALUES ('ws_1', '2026-11-23T00:00:00Z', '2026-11-23T00:00:00Z');
      INSERT INTO tpl_clients VALUES ('cli_1', 'Client', 'residential', '', '', '', '[]', '', -144000);
      INSERT INTO tpl_properties VALUES ('prop_1', 'cli_1', 'Home', '', '', 'TX', '', 1, NULL);
      INSERT INTO tpl_jobs VALUES ('job_1', 1001, 'cli_1', 'prop_1', NULL, 'Mowing', -11, '08:00', 60,
        'completed', 'low', '[]', 100, '', '{}',
        '[{"status":"new","minute":-21060},{"status":"completed","minute":-15300}]', -21060, -15300);
      INSERT INTO tpl_invoices (id, number, job_id, client_id, issue_day, due_day, line_items,
        subtotal_cents, tax_cents, total_cents, status, sent_minute, paid_minute, created_minute)
      VALUES ('inv_1', 'INV-1', 'job_1', 'cli_1', -10, 4, '[]', 100, 0, 100, 'draft', NULL, NULL, -13800);
    `);
  });

  it('keeps 14 days of payment terms on every weekday', () => {
    for (const today of WEEK) {
      clone(today);
      const invoice = sqlite
        .prepare('SELECT issue_date, due_date, sent_at, paid_at FROM invoices')
        .get() as Record<string, string | null>;

      expect(invoice).toEqual({
        issue_date: walk(today, -10),
        due_date: addDays(walk(today, -10), 14),
        sent_at: null,
        paid_at: null,
      });
      for (const table of ['activities', 'invoices', 'jobs', 'properties', 'clients']) {
        sqlite.exec(`DELETE FROM ${table}`);
      }
    }
  });

  it('puts the status history on the days of the job', () => {
    clone(SUNDAY);
    const job = sqlite
      .prepare('SELECT scheduled_date, status_history, updated_at FROM jobs')
      .get() as Record<string, string>;

    expect(job.scheduled_date).toBe('2026-11-13');
    expect(JSON.parse(job.status_history ?? '')).toEqual([
      { status: 'new', at: '2026-11-09T09:00:00Z' },
      { status: 'completed', at: '2026-11-13T09:00:00Z' },
    ]);
    expect(job.updated_at).toBe('2026-11-13T09:00:00Z');
  });
});
