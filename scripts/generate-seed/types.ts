import type {
  ClientTypeType,
  JobPriorityType,
  JobStatusType,
  ServiceCategoryType,
  StoredInvoiceStatusType,
} from '../../shared/types/index.ts';

export type SqlValueType = string | number | null;

export type SqlRowType = Record<string, SqlValueType>;

export type GeneratorType<T> = () => T;

export type KeyGetterType<T, K> = (value: T) => K;

export type WeightGetterType<T> = (item: T) => number;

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

/** What is done for whom and when; the crew, the time and the history are added by `buildJobs`. */
export interface JobPlanInterface {
  day: number;
  service: ServiceSeedInterface;
  client: ClientSeedInterface;
  property: PropertySeedInterface;
  lineItems: LineItemSeedInterface[];
  totalCents: number;
  isCancelled: boolean;
}

export interface JobSlotInterface {
  plan: JobPlanInterface;
  crewId: string;
  startMinute: number;
  durationMinutes: number;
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

export interface JobsContextInterface {
  random: RandomInterface;
  today: Date;
  clients: ClientSeedInterface[];
  properties: PropertySeedInterface[];
}

export interface ClientsResultInterface {
  clients: ClientSeedInterface[];
  properties: PropertySeedInterface[];
}

/** Jobs and the invoices made from them. */
export interface WorkInterface {
  jobs: JobSeedInterface[];
  invoices: InvoiceSeedInterface[];
}

export interface WorkContextInterface {
  today: Date;
  clients: ClientSeedInterface[];
  properties: PropertySeedInterface[];
}

/** Dates of one dashboard visit as day numbers (days since 1970-01-01). */
export interface DashboardVisitInterface {
  today: number;
  dayOfMonth: number;
  monthStart: number;
  previousMonthStart: number;
  previousMonthSameDay: number;
  /** First days of the full months of the revenue chart, the oldest first. */
  fullMonthStarts: number[];
  /** Day number of a working-day offset. */
  getDay: (offset: number) => number;
}

/** Growth against the period before (0.1 = +10%); NULL when that period is empty. */
export interface DashboardGrowthInterface {
  revenue: number | null;
  jobValue: number | null;
  /** The last full month against the average of the months before it. */
  fullMonth: number | null;
}
