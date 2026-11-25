import type {
  ClientTypeType,
  InvoiceStatusType,
  JobPriorityType,
  JobStatusType,
  LineItemInterface,
} from '@shared/types';

export interface JobRowInterface {
  id: string;
  number: number;
  client_id: string;
  property_id: string;
  crew_id: string | null;
  title: string;
  scheduled_date: string;
  start_time: string;
  duration_minutes: number;
  status: JobStatusType;
  priority: JobPriorityType;
  line_items: string;
  total_cents: number;
  notes: string;
  photos: string;
  status_history: string;
  created_at: string;
  updated_at: string;
}

export interface JobListRowInterface extends JobRowInterface {
  client_name: string;
  client_type: ClientTypeType;
  property_label: string;
  property_city: string;
  crew_name: string | null;
  crew_color: string | null;
  invoice_id: string | null;
}

export interface JobClientRowInterface {
  id: string;
  name: string;
  type: ClientTypeType;
  contact_name: string;
  email: string;
  phone: string;
}

export interface JobPropertyRowInterface {
  id: string;
  client_id: string;
  label: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  area_sqft: number;
  photo: string | null;
}

export interface JobInvoiceRowInterface {
  id: string;
  number: string;
  status: InvoiceStatusType;
  total_cents: number;
  due_date: string;
}

export interface CatalogServiceRowInterface {
  id: string;
  name: string;
  unit: string;
  unit_price_cents: number;
  is_active: number;
}

export interface CrewDayJobRowInterface {
  id: string;
  number: number;
  /** Null only for a job of a bulk change that has no crew yet. */
  crew_id: string | null;
  scheduled_date: string;
  start_time: string;
  duration_minutes: number;
  status: JobStatusType;
  title: string;
  client_name: string;
}

export interface JobsWhereInterface {
  sql: string;
  params: (string | number)[];
}

export interface ResolvedJobInputInterface {
  lineItems: LineItemInterface[];
  clientName: string;
}
