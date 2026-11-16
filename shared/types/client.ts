import type { ClientTypeType, InvoiceStatusType, JobStatusType } from './enums.ts';

export interface PropertyInterface {
  id: string;
  clientId: string;
  label: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  areaSqft: number;
  photo: string | null;
}

export interface ClientInterface {
  id: string;
  name: string;
  type: ClientTypeType;
  contactName: string;
  email: string;
  phone: string;
  tags: string[];
  notes: string;
  createdAt: string;
}

export interface ClientListItemInterface extends ClientInterface {
  propertiesCount: number;
  /** City of the first property, for the list. */
  primaryCity: string | null;
  jobsCount: number;
  /** Sum of paid invoices. */
  lifetimeValueCents: number;
  /** Most recent job date that is not in the future (YYYY-MM-DD). */
  lastJobDate: string | null;
}

export interface ClientPropertyInterface extends PropertyInterface {
  /** Properties with jobs cannot be removed. */
  jobsCount: number;
}

export interface ClientStatsInterface {
  lifetimeValueCents: number;
  /** Sent and not yet paid, overdue included. */
  outstandingCents: number;
  overdueCents: number;
  jobsCount: number;
  completedJobsCount: number;
  lastJobDate: string | null;
  nextJobDate: string | null;
}

export interface ClientJobSummaryInterface {
  id: string;
  number: number;
  title: string;
  propertyId: string;
  scheduledDate: string;
  status: JobStatusType;
  totalCents: number;
}

export interface ClientInvoiceSummaryInterface {
  id: string;
  number: string;
  jobId: string;
  issueDate: string;
  dueDate: string;
  totalCents: number;
  status: InvoiceStatusType;
  paidAt: string | null;
}

export interface ClientDetailsInterface {
  client: ClientInterface;
  properties: ClientPropertyInterface[];
  stats: ClientStatsInterface;
  /** Newest first. */
  jobs: ClientJobSummaryInterface[];
  /** Newest first. */
  invoices: ClientInvoiceSummaryInterface[];
}
