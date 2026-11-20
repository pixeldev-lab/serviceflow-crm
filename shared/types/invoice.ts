import type { ClientTypeType, InvoiceStatusType } from './enums.ts';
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
  /** When it was marked as sent; null for drafts. */
  sentAt: string | null;
  paidAt: string | null;
  createdAt: string;
  /** Printed on the invoice; empty when there is none. */
  note: string;
}

export interface InvoiceListItemInterface extends Omit<InvoiceInterface, 'lineItems' | 'note'> {
  clientName: string;
  clientType: ClientTypeType;
  jobNumber: number;
  jobTitle: string;
}

export interface InvoiceSummaryBucketInterface {
  amountCents: number;
  count: number;
}

/** Workspace totals shown above the invoices list; independent of list filters. */
export interface InvoicesSummaryInterface {
  /** Sent and overdue. */
  outstanding: InvoiceSummaryBucketInterface;
  overdue: InvoiceSummaryBucketInterface;
  /** Paid during the last 30 days, today included. */
  paidRecently: InvoiceSummaryBucketInterface;
  draft: InvoiceSummaryBucketInterface;
}

export interface InvoiceClientInterface {
  id: string;
  name: string;
  type: ClientTypeType;
  contactName: string;
  email: string;
  phone: string;
}

export interface InvoiceJobInterface {
  id: string;
  number: number;
  title: string;
  scheduledDate: string;
}

export interface InvoiceServiceAddressInterface {
  label: string;
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface InvoiceCompanyInterface {
  name: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  taxRateBps: number;
}

export interface InvoiceDetailsInterface {
  invoice: InvoiceInterface;
  client: InvoiceClientInterface;
  job: InvoiceJobInterface;
  serviceAddress: InvoiceServiceAddressInterface;
  company: InvoiceCompanyInterface;
}
