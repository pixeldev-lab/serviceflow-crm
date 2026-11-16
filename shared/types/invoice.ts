import type { InvoiceStatusType } from './enums.ts';
import type { LineItemInterface } from './line-item.ts';

export interface InvoiceInterface {
  id: string;
  number: string;
  jobId: string;
  clientId: string;
  /** YYYY-MM-DD. */
  issueDate: string;
  /** YYYY-MM-DD. */
  dueDate: string;
  lineItems: LineItemInterface[];
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  /** Includes the derived `overdue` status. */
  status: InvoiceStatusType;
  paidAt: string | null;
  createdAt: string;
}
