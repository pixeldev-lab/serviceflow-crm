import type { InvoiceDetailsInterface } from '@shared/types';

import type { BackLinkStateInterface } from '@/hooks';

export interface InvoiceDocumentPropsInterface {
  details: InvoiceDetailsInterface;
  /** Route state for the job and client links, so they return to this invoice. */
  linkState: BackLinkStateInterface;
}
