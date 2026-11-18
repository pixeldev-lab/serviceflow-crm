import type { JobInvoiceSummaryInterface, JobStatusType } from '@shared/types';

import type { BackLinkStateInterface } from '@/hooks';

export interface JobInvoiceCardPropsInterface {
  invoice: JobInvoiceSummaryInterface | null;
  jobId: string;
  jobStatus: JobStatusType;
  /** Route state for the invoice link, so the invoice page returns to this job. */
  linkState: BackLinkStateInterface;
}
