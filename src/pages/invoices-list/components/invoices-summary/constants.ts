import type { SummaryCardInterface } from './types';

/** A click on a card filters the list by its statuses; a second click clears the filter. */
export const SUMMARY_CARDS: SummaryCardInterface[] = [
  { key: 'outstanding', label: 'Outstanding', statuses: ['sent', 'overdue'], tone: 'default' },
  { key: 'overdue', label: 'Overdue', statuses: ['overdue'], tone: 'danger' },
  { key: 'paidRecently', label: 'Paid · last 30 days', statuses: ['paid'], tone: 'success' },
  { key: 'draft', label: 'Drafts', statuses: ['draft'], tone: 'default' },
];
