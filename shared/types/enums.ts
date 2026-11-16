import type {
  ACTIVITY_TYPES,
  CLIENT_TYPES,
  INVOICE_STATUSES,
  JOB_PRIORITIES,
  JOB_STATUSES,
  SERVICE_CATEGORIES,
} from '../constants/index.ts';

export type JobStatusType = (typeof JOB_STATUSES)[number];
export type JobPriorityType = (typeof JOB_PRIORITIES)[number];
export type StoredInvoiceStatusType = (typeof INVOICE_STATUSES)[number];
export type InvoiceStatusType = StoredInvoiceStatusType | 'overdue';
export type ClientTypeType = (typeof CLIENT_TYPES)[number];
export type ServiceCategoryType = (typeof SERVICE_CATEGORIES)[number];
export type ActivityTypeType = (typeof ACTIVITY_TYPES)[number];
