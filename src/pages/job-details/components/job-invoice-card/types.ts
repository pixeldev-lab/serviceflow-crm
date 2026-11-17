import type { JobInvoiceSummaryInterface, JobStatusType } from '@shared/types';

export interface JobInvoiceCardPropsInterface {
  invoice: JobInvoiceSummaryInterface | null;
  jobStatus: JobStatusType;
}
