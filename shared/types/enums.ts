import type {
  ACTIVITY_TYPES,
  CLIENT_TYPES,
  INVOICE_DISPLAY_STATUSES,
  INVOICE_STATUSES,
  JOB_INVOICE_FILTERS,
  JOB_PHOTO_GROUPS,
  JOB_PRIORITIES,
  JOB_STATUSES,
  SERVICE_CATEGORIES,
  SORT_ORDERS,
} from '../constants/index.ts';

export type JobStatusType = (typeof JOB_STATUSES)[number];
export type JobPhotoGroupType = (typeof JOB_PHOTO_GROUPS)[number];
export type JobPriorityType = (typeof JOB_PRIORITIES)[number];
export type JobInvoiceFilterType = (typeof JOB_INVOICE_FILTERS)[number];
export type StoredInvoiceStatusType = (typeof INVOICE_STATUSES)[number];
export type InvoiceStatusType = (typeof INVOICE_DISPLAY_STATUSES)[number];
export type ClientTypeType = (typeof CLIENT_TYPES)[number];
export type ServiceCategoryType = (typeof SERVICE_CATEGORIES)[number];
export type ActivityTypeType = (typeof ACTIVITY_TYPES)[number];
export type SortOrderType = (typeof SORT_ORDERS)[number];
