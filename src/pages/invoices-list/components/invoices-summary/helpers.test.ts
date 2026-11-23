import { invoicesListQuerySchema } from '@shared/schemas';
import { describe, expect, it } from 'vitest';

import { SUMMARY_CARDS } from './constants';
import { getCardFilter, isCardActive } from './helpers';

const TODAY = '2026-11-23';

const getActiveKeys = (query: Record<string, string>) =>
  SUMMARY_CARDS.filter((card) =>
    isCardActive(card, invoicesListQuerySchema.parse(query), TODAY),
  ).map((card) => card.key);

describe('summary cards', () => {
  it('filter by the 30 days the paid card counts, today included', () => {
    const paidCard = SUMMARY_CARDS.find((card) => card.key === 'paidRecently');

    expect(paidCard && getCardFilter(paidCard, TODAY)).toEqual({
      status: ['paid'],
      paidFrom: '2026-10-25',
      paidTo: TODAY,
    });
  });

  it('are active when the list shows exactly their invoices', () => {
    expect(getActiveKeys({})).toEqual([]);
    expect(getActiveKeys({ status: 'overdue,sent' })).toEqual(['outstanding']);
    expect(getActiveKeys({ status: 'paid' })).toEqual([]);
    expect(getActiveKeys({ status: 'paid', paidFrom: '2026-10-25', paidTo: TODAY })).toEqual([
      'paidRecently',
    ]);
    expect(getActiveKeys({ status: 'paid', paidFrom: '2026-11-01', paidTo: TODAY })).toEqual([]);
  });

  it('clear the payment dates of another card', () => {
    const overdueCard = SUMMARY_CARDS.find((card) => card.key === 'overdue');

    expect(overdueCard && getCardFilter(overdueCard, TODAY)).toEqual({
      status: ['overdue'],
      paidFrom: undefined,
      paidTo: undefined,
    });
  });
});
