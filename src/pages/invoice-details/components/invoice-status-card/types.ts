import type { InvoiceDetailsInterface } from '@shared/types';

import type { BackLinkStateInterface } from '@/hooks';

export interface InvoiceStatusCardPropsInterface {
  details: InvoiceDetailsInterface;
  /** Route state for the job and client links, so they return to this invoice. */
  linkState: BackLinkStateInterface;
}

export interface StatusNoteInterface {
  text: string;
  tone: 'secondary' | 'danger' | 'success';
}
