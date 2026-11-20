import type { InvoiceDetailsInterface } from '@shared/types';
import type { ReactNode } from 'react';

import type { BackLinkStateInterface } from '@/hooks';

export interface InvoiceStatusCardPropsInterface {
  details: InvoiceDetailsInterface;
  /** Route state for the job and client links, so they return to this invoice. */
  linkState: BackLinkStateInterface;
  /** Shown under the details, e.g. "Delete draft" or "Undo payment". */
  footer?: ReactNode;
}

export interface StatusNoteInterface {
  text: string;
  tone: 'secondary' | 'danger' | 'success';
}
