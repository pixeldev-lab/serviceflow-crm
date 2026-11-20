import type {
  ClientTypeType,
  JobPriorityType,
  JobStatusType,
  ServiceCategoryType,
  StoredInvoiceStatusType,
} from '../../shared/types/index.ts';

export type SqlValueType = string | number | null;

export type SqlRowType = Record<string, SqlValueType>;

export interface RandomInterface {
  next: () => number;
  int: (min: number, max: number) => number;
  chance: (probability: number) => boolean;
  pick: <T>(items: readonly T[]) => T;
  pickMany: <T>(items: readonly T[], count: number) => T[];
}

export interface CompanyProfileSeedInterface {
  name: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  taxRateBps: number;
  paymentTermsDays: number;
}

export interface CrewSeedInterface {
  id: string;
  name: string;
  color: string;
}

export interface CrewMemberSeedInterface {
  id: string;
  crewId: string;
  name: string;
  role: string;
  skills: string[];
  color: string;
}

export interface ServiceSeedInterface {
  id: string;
  name: string;
  category: ServiceCategoryType;
  description: string;
  unit: string;
  unitPriceCents: number;
  durationMinutes: number;
  /** Typical quantity range for a job line item. */
  quantity: [number, number];
  /** Relative demand per calendar month (index 0 = January). */
  seasonality: readonly number[];
}

export interface CommercialClientSeedInterface {
  name: string;
  contactName: string;
  propertyLabels: string[];
}

export interface ClientSeedInterface {
  id: string;
  name: string;
  type: ClientTypeType;
  contactName: string;
  email: string;
  phone: string;
  tags: string[];
  notes: string;
  createdMinute: number;
}

export interface PropertySeedInterface {
  id: string;
  clientId: string;
  label: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  areaSqft: number;
}

export interface LineItemSeedInterface {
  serviceId: string;
  name: string;
  unit: string;
  quantity: number;
  unitPriceCents: number;
}

export interface StatusHistoryEntrySeedInterface {
  status: JobStatusType;
  minute: number;
}

export interface JobSeedInterface {
  id: string;
  number: number;
  clientId: string;
  propertyId: string;
  crewId: string | null;
  title: string;
  scheduledDay: number;
  startTime: string;
  durationMinutes: number;
  status: JobStatusType;
  priority: JobPriorityType;
  lineItems: LineItemSeedInterface[];
  totalCents: number;
  notes: string;
  statusHistory: StatusHistoryEntrySeedInterface[];
  createdMinute: number;
  updatedMinute: number;
}

export interface InvoiceSeedInterface {
  id: string;
  number: string;
  jobId: string;
  clientId: string;
  issueDay: number;
  dueDay: number;
  lineItems: LineItemSeedInterface[];
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  status: StoredInvoiceStatusType;
  sentMinute: number | null;
  paidMinute: number | null;
  createdMinute: number;
}

export interface ActivitySeedInterface {
  id: string;
  type: string;
  entityType: 'job' | 'invoice' | 'client';
  entityId: string;
  message: string;
  createdMinute: number;
}

export interface ClientsResultInterface {
  clients: ClientSeedInterface[];
  properties: PropertySeedInterface[];
}
