import type { DashboardAttentionInterface } from '@shared/types';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderPage } from '@/testing';

import { NeedsAttentionCard } from './needs-attention-card';

const TODAY = '2026-11-27';

const NOTHING: DashboardAttentionInterface = {
  overdueInvoices: { count: 0, amountCents: 0, oldestDueDate: null },
  pastOpenJobs: { count: 0 },
  unassignedJobs: { count: 0, earliestDate: null },
  uninvoicedJobs: { count: 0 },
  draftInvoices: { count: 0 },
};

const EVERYTHING: DashboardAttentionInterface = {
  overdueInvoices: { count: 6, amountCents: 279285, oldestDueDate: '2026-06-26' },
  pastOpenJobs: { count: 1 },
  unassignedJobs: { count: 7, earliestDate: '2026-11-30' },
  uninvoicedJobs: { count: 4 },
  draftInvoices: { count: 2 },
};

const renderCard = (attention: DashboardAttentionInterface) =>
  renderPage(<NeedsAttentionCard attention={attention} today={TODAY} />, { path: '/', url: '/' });

describe('NeedsAttentionCard', () => {
  it('lists the work by urgency, each row opening its filtered list', () => {
    renderCard(EVERYTHING);

    const links = screen.getAllByRole('link');

    expect(links.map((link) => link.textContent)).toEqual([
      'Overdue invoices6$2,792.85 · oldest 154 days late',
      'Past jobs still open1Complete or reschedule them',
      'Jobs without a crew7Earliest Mon, Nov 30',
      'Completed, not invoiced4Ready to invoice',
      'Draft invoices2Not sent yet',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/invoices?status=overdue',
      '/jobs?status=new%2Cscheduled%2Cin_progress&dateTo=2026-11-26',
      '/jobs?status=new%2Cscheduled%2Cin_progress&crewId=unassigned',
      '/jobs?status=completed&invoice=none',
      '/invoices?status=draft',
    ]);
  });

  it('leaves out what needs nothing', () => {
    renderCard({ ...NOTHING, draftInvoices: { count: 1 } });

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link', { name: /Draft invoices/ })).toBeInTheDocument();
  });

  it('says so when nothing needs attention', () => {
    renderCard(NOTHING);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('All caught up')).toBeInTheDocument();
  });
});
