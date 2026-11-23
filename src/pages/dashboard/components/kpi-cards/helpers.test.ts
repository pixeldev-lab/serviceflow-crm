import type { DashboardInterface } from '@shared/types';
import { describe, expect, it } from 'vitest';

import { buildKpiCards } from './helpers';

const comparison = { amountCents: 100_00, previousAmountCents: 100_00, count: 14 };

// The cards read only the date and the KPIs.
const dashboard = {
  today: '2026-11-23',
  kpis: {
    revenue: comparison,
    openJobs: { count: 5, unassignedCount: 0 },
    overdueInvoices: { amountCents: 100_00, count: 1 },
    averageJobValue: comparison,
  },
} as DashboardInterface;

describe('buildKpiCards', () => {
  it('links the revenue of the month to its payments', () => {
    const card = buildKpiCards(dashboard).find(({ key }) => key === 'revenue');

    expect(card?.note).toBe('14 payments');
    expect(card?.path).toBe('/invoices?status=paid&paidFrom=2026-11-01&paidTo=2026-11-23');
  });
});
