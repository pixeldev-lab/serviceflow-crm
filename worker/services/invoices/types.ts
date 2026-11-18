import type {
  ClientTypeType,
  InvoiceInterface,
  InvoiceStatusType,
  JobStatusType,
  StoredInvoiceStatusType,
} from '@shared/types';

export interface InvoiceRowInterface {
  id: string;
  number: string;
  job_id: string;
  client_id: string;
  issue_date: string;
  due_date: string;
  line_items: string;
  subtotal_cents: number;
  tax_cents: number;
  total_cents: number;
  /** Derived status (`overdue` included). */
  status: InvoiceStatusType;
  stored_status: StoredInvoiceStatusType;
  paid_at: string | null;
  created_at: string;
}

export interface InvoiceListRowInterface extends Omit<InvoiceRowInterface, 'line_items'> {
  client_name: string;
  client_type: ClientTypeType;
  job_number: number;
  job_title: string;
}

export interface InvoiceDetailsRowInterface extends InvoiceRowInterface {
  client_name: string;
  client_type: ClientTypeType;
  contact_name: string;
  email: string;
  phone: string;
  job_number: number;
  job_title: string;
  scheduled_date: string;
  property_label: string;
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface CompanyRowInterface {
  name: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  tax_rate_bps: number;
  payment_terms_days: number;
}

export interface InvoiceJobRowInterface {
  id: string;
  number: number;
  client_id: string;
  client_name: string;
  status: JobStatusType;
  line_items: string;
  total_cents: number;
}

export interface InvoiceSummaryRowInterface {
  outstanding_cents: number;
  outstanding_count: number;
  overdue_cents: number;
  overdue_count: number;
  paid_recently_cents: number;
  paid_recently_count: number;
  draft_cents: number;
  draft_count: number;
}

export interface InvoicesWhereInterface {
  sql: string;
  params: (string | number)[];
}

export type InvoiceFieldsType = Omit<InvoiceInterface, 'lineItems'>;
