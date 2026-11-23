import { SEARCH_GROUP_LIMIT } from '@shared/constants';
import { describe, expect, it } from 'vitest';

import { searchWorkspace } from './search';

interface RecordedStatementInterface {
  sql: string;
  params: unknown[];
}

/** D1 stand-in: every list batch is [count, page]; counts answer `total`, pages no rows. */
const createFakeDb = (totals: Record<'clients' | 'jobs' | 'invoices', number>) => {
  const batches: RecordedStatementInterface[][] = [];
  const prepare = (sql: string) => {
    const statement: RecordedStatementInterface & { bind: (...params: unknown[]) => unknown } = {
      sql,
      params: [],
      bind: (...params: unknown[]) => {
        statement.params = params;
        return statement;
      },
    };

    return statement;
  };
  const getTotal = (sql: string) => {
    if (sql.includes('FROM invoices AS i')) return totals.invoices;
    if (sql.includes('FROM jobs AS j')) return totals.jobs;
    return totals.clients;
  };
  const db = {
    prepare,
    batch: async (statements: RecordedStatementInterface[]) => {
      batches.push(statements);
      return statements.map((statement) => ({
        results: statement.sql.includes('COUNT(*) AS total')
          ? [{ total: getTotal(statement.sql) }]
          : [],
      }));
    },
  };

  return { db: db as unknown as D1Database, batches };
};

describe('searchWorkspace', () => {
  it('returns empty groups without reading when the text is shorter than two characters', async () => {
    const { db, batches } = createFakeDb({ clients: 1, jobs: 1, invoices: 1 });

    const results = await searchWorkspace(db, 'ws_1', { search: 'a' });

    expect(batches).toHaveLength(0);
    expect(results).toEqual({
      clients: { items: [], total: 0 },
      jobs: { items: [], total: 0 },
      invoices: { items: [], total: 0 },
    });
  });

  it('runs each list query with the search and the group limit and returns the totals', async () => {
    const { db, batches } = createFakeDb({ clients: 2, jobs: 23, invoices: 7 });

    const results = await searchWorkspace(db, 'ws_1', { search: '#118' });

    expect(batches).toHaveLength(3);
    for (const [count, page] of batches) {
      expect(count?.params[0]).toBe('ws_1');
      expect(page?.params).toContain(SEARCH_GROUP_LIMIT);
      expect(page?.params.at(-1)).toBe(0);
    }
    const texts = batches.map(([count]) => count?.params[1]);
    // Clients match the text as typed; jobs and invoices drop the leading `#` like their lists.
    expect(texts).toEqual(['#118', '118', '118']);
    expect(results.clients.total).toBe(2);
    expect(results.jobs.total).toBe(23);
    expect(results.invoices.total).toBe(7);
  });

  it('searches the lists without LIKE, so D1 takes a text longer than 50 bytes', async () => {
    const { db, batches } = createFakeDb({ clients: 0, jobs: 0, invoices: 0 });

    await searchWorkspace(db, 'ws_1', { search: 'a'.repeat(100) });

    const statements = batches.flat();
    expect(statements).toHaveLength(6);
    for (const statement of statements) {
      expect(statement.params[1]).toBe('a'.repeat(100));
      expect(statement.sql).not.toMatch(/\bLIKE\b/i);
    }
  });
});
