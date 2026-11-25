import type { InvoiceDetailsInterface } from '@shared/types';

import type { BackLinkInterface } from '@/hooks';

export interface DeleteDraftButtonPropsInterface {
  details: InvoiceDetailsInterface;
  /** The invoice page's back link; the job opened after the delete keeps its origin. */
  backLink: BackLinkInterface;
}
