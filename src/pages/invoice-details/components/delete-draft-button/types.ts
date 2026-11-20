import type { InvoiceDetailsInterface } from '@shared/types';

import type { BackLinkInterface, BackLinkStateInterface } from '@/hooks';

export interface DeleteDraftButtonPropsInterface {
  details: InvoiceDetailsInterface;
  /** The invoice page's back link; the job opened after the delete keeps its origin. */
  backLink: BackLinkInterface;
}

export interface JobRedirectInterface {
  path: string;
  state?: BackLinkStateInterface;
}
