import { addDays, getTodayUtc } from '@shared/helpers';
import type { StoredInvoiceStatusType } from '@shared/types';
import { describe, expect, it } from 'vitest';

import { ApiError } from '../../helpers';
import type { CompanyRowInterface } from '../company';
import { deleteInvoice, undoInvoicePayment, updateInvoice } from './invoices';
import type { InvoiceDetailsRowInterface } from './types';

interface RecordedStatementInterface {
  sql: string;
  params: unknown[];
}

const TODAY = getTodayUtc();
const JOB_DATE = addDays(TODAY, -10);

const createInvoiceRow = (status: StoredInvoiceStatusType): InvoiceDetailsRowInterface => ({
  id: 'inv_1',
  number: 'INV-2142',
  job_id: 'job_1',
  client_id: 'cli_1',
  issue_date: addDays(TODAY, -2),
  due_date: addDays(TODAY, 12),
  line_items: '[]',
  subtotal_cents: 20_000,
  tax_cents: 1650,
  total_cents: 21_650,
  status,
  stored_status: status,
  sent_at: null,
  paid_at: null,
  created_at: `${TODAY}T09:00:00Z`,
  note: '',
  client_name: 'Aaron Brennan',
  client_type: 'residential',
  contact_name: 'Aaron Brennan',
  email: 'aaron@example.com',
  phone: '(555) 010-0011',
  job_number: 1181,
  job_title: 'Lawn mowing',
  scheduled_date: JOB_DATE,
  property_label: 'Home',
  street: '1 Elm St',
  city: 'Portland',
  state: 'OR',
  zip: '97201',
});

const COMPANY_ROW = { name: 'GreenLeaf', tax_rate_bps: 825 } as CompanyRowInterface;

/**
 * D1 stand-in: a batch of reads (the invoice + company) gets the row; any other batch is a
 * write, recorded, and every statement reports `changes` (0 = the draft was sent meanwhile).
 */
const createFakeDb = (row: InvoiceDetailsRowInterface, changes = 1) => {
  const writes: RecordedStatementInterface[][] = [];
  const prepare = (sql: string) => {
    const statement = {
      sql,
      params: [] as unknown[],
      bind: (...params: unknown[]) => {
        statement.params = params;
        return statement;
      },
    };

    return statement;
  };
  const db = {
    prepare,
    batch: async (statements: RecordedStatementInterface[]) => {
      if (statements[0]?.sql.trim().startsWith('SELECT')) {
        return [{ results: [row] }, { results: [COMPANY_ROW] }];
      }

      writes.push(statements.map(({ sql, params }) => ({ sql, params })));
      return statements.map(() => ({ meta: { changes } }));
    },
  };

  // Only the methods the service calls are implemented.
  return { db: db as unknown as D1Database, writes };
};

const getFieldError = async (promise: Promise<unknown>) => {
  const error = await promise.catch((caught: unknown) => caught);

  expect(error).toBeInstanceOf(ApiError);
  return (error as ApiError).fields;
};

describe('updateInvoice', () => {
  it('saves the issue date, the due date from the terms and the note of a draft', async () => {
    const { db, writes } = createFakeDb(createInvoiceRow('draft'));
    const issueDate = addDays(TODAY, -1);

    await updateInvoice(db, 'ws_1', 'inv_1', {
      issueDate,
      paymentTermsDays: 30,
      note: 'Gate code 1234',
    });

    expect(writes).toHaveLength(1);
    expect(writes[0]?.[0]?.sql).toContain("AND status = 'draft'");
    expect(writes[0]?.[0]?.params).toEqual([
      'ws_1',
      'inv_1',
      issueDate,
      addDays(issueDate, 30),
      'Gate code 1234',
    ]);
  });

  it('rejects an issue date in the future or before the job date', async () => {
    const { db, writes } = createFakeDb(createInvoiceRow('draft'));
    const input = { paymentTermsDays: 14, note: '' };

    expect(
      await getFieldError(
        updateInvoice(db, 'ws_1', 'inv_1', { ...input, issueDate: addDays(TODAY, 1) }),
      ),
    ).toEqual([{ path: 'issueDate', message: 'The issue date cannot be in the future' }]);
    expect(
      await getFieldError(
        updateInvoice(db, 'ws_1', 'inv_1', { ...input, issueDate: addDays(JOB_DATE, -1) }),
      ),
    ).toEqual([{ path: 'issueDate', message: 'The issue date cannot be before the job date' }]);
    expect(writes).toHaveLength(0);
  });

  it('refuses to edit a sent invoice', async () => {
    const { db, writes } = createFakeDb(createInvoiceRow('sent'));

    await expect(
      updateInvoice(db, 'ws_1', 'inv_1', { issueDate: TODAY, paymentTermsDays: 14, note: '' }),
    ).rejects.toMatchObject({ code: 'CONFLICT' });
    expect(writes).toHaveLength(0);
  });
});

describe('deleteInvoice', () => {
  it('deletes the draft, its feed events and logs a deleted event on the job', async () => {
    const { db, writes } = createFakeDb(createInvoiceRow('draft'));

    await deleteInvoice(db, 'ws_1', 'inv_1');

    const [deleteInvoiceStatement, deleteEvents, insertEvent] = writes[0] ?? [];

    expect(deleteInvoiceStatement?.sql).toMatch(/DELETE FROM invoices .*status = 'draft'/);
    expect(deleteInvoiceStatement?.params).toEqual(['ws_1', 'inv_1']);
    expect(deleteEvents?.sql).toContain("entity_type = 'invoice' AND entity_id = ?2");
    expect(deleteEvents?.sql).toContain('NOT EXISTS');
    expect(insertEvent?.sql).toContain("'invoice_deleted', 'job'");
    expect(insertEvent?.sql).toContain('NOT EXISTS');
    expect(insertEvent?.params).toEqual([
      'ws_1',
      'inv_1',
      expect.stringMatching(/^act_/),
      'job_1',
      'Draft INV-2142 deleted for Aaron Brennan',
    ]);
  });

  it('refuses to delete a sent invoice', async () => {
    const { db, writes } = createFakeDb(createInvoiceRow('sent'));

    await expect(deleteInvoice(db, 'ws_1', 'inv_1')).rejects.toMatchObject({ code: 'CONFLICT' });
    expect(writes).toHaveLength(0);
  });

  it('reports a conflict when the draft was sent before the delete ran', async () => {
    const { db } = createFakeDb(createInvoiceRow('draft'), 0);

    await expect(deleteInvoice(db, 'ws_1', 'inv_1')).rejects.toMatchObject({ code: 'CONFLICT' });
  });
});

describe('undoInvoicePayment', () => {
  it('moves a paid invoice back to sent and logs the undo after the update', async () => {
    const { db, writes } = createFakeDb(createInvoiceRow('paid'));

    await undoInvoicePayment(db, 'ws_1', 'inv_1');

    const [updateStatement, insertEvent] = writes[0] ?? [];

    expect(updateStatement?.sql).toMatch(
      /SET status = 'sent', paid_at = NULL[\s\S]*AND status = 'paid'/,
    );
    expect(updateStatement?.params).toEqual(['ws_1', 'inv_1']);
    expect(insertEvent?.sql).toContain("'invoice_payment_undone', 'invoice', ?2");
    expect(insertEvent?.sql).toContain('WHERE changes() = 1');
    expect(insertEvent?.params).toEqual([
      'ws_1',
      'inv_1',
      expect.stringMatching(/^act_/),
      'Payment for INV-2142 undone (Aaron Brennan, $216.50)',
    ]);
  });

  it.each(['draft', 'sent'] as const)('refuses an invoice that is %s', async (status) => {
    const { db, writes } = createFakeDb(createInvoiceRow(status));

    await expect(undoInvoicePayment(db, 'ws_1', 'inv_1')).rejects.toMatchObject({
      code: 'CONFLICT',
      message: 'Invoice INV-2142 has no payment to undo.',
    });
    expect(writes).toHaveLength(0);
  });

  it('reports a conflict when the payment was undone before the update ran', async () => {
    const { db } = createFakeDb(createInvoiceRow('paid'), 0);

    await expect(undoInvoicePayment(db, 'ws_1', 'inv_1')).rejects.toMatchObject({
      code: 'CONFLICT',
    });
  });
});
