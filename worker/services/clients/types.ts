import type { ClientTypeType, InvoiceStatusType, JobStatusType } from '@shared/types';

export interface ClientRowInterface {
  id: string;
  name: string;
  type: ClientTypeType;
  contact_name: string;
  email: string;
  phone: string;
  tags: string;
  notes: string;
  created_at: string;
}

export interface ClientListRowInterface extends ClientRowInterface {
  properties_count: number;
  primary_city: string | null;
  jobs_count: number;
  lifetime_value_cents: number;
  last_job_date: string | null;
}

export interface PropertyRowInterface {
  id: string;
  client_id: string;
  label: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  area_sqft: number;
  photo: string | null;
  jobs_count: number;
}

export interface ClientJobRowInterface {
  id: string;
  number: number;
  title: string;
  property_id: string;
  scheduled_date: string;
  status: JobStatusType;
  total_cents: number;
}

export interface ClientInvoiceRowInterface {
  id: string;
  number: string;
  job_id: string;
  issue_date: string;
  due_date: string;
  total_cents: number;
  status: InvoiceStatusType;
  paid_at: string | null;
}

export interface SqlQueryInterface {
  sql: string;
  params: (string | number)[];
}
