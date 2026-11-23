import { PAID_RECENTLY_DAYS } from '@shared/constants';

import type { SummaryCardInterface } from './types';

/** A click on a card shows the invoices it counts; a second click clears the filter. */
export const SUMMARY_CARDS: SummaryCardInterface[] = [
  { key: 'outstanding', label: 'Outstanding', statuses: ['sent', 'overdue'], tone: 'default' },
  { key: 'overdue', label: 'Overdue', statuses: ['overdue'], tone: 'danger' },
  {
    key: 'paidRecently',
    label: `Paid · last ${PAID_RECENTLY_DAYS} days`,
    statuses: ['paid'],
    paidPreset: 'last-30',
    tone: 'success',
  },
  { key: 'draft', label: 'Drafts', statuses: ['draft'], tone: 'default' },
];
