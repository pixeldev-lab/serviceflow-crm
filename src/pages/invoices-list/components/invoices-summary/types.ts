import type { InvoicesSummaryInterface, InvoiceStatusType } from '@shared/types';

export interface SummaryCardInterface {
  key: keyof InvoicesSummaryInterface;
  label: string;
  statuses: InvoiceStatusType[];
  tone: 'default' | 'danger' | 'success';
}

export interface InvoicesSummaryPropsInterface {
  /** Current status filter of the list. */
  status: InvoiceStatusType[];
  onStatusChange: (status: InvoiceStatusType[]) => void;
}
