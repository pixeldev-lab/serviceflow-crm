import type { InvoiceStatusType } from '@shared/types';

export interface InvoiceStatusTagPropsInterface {
  status: InvoiceStatusType;
  /** Shows a caret inside the tag when the tag opens a menu. */
  hasMenu?: boolean;
}
