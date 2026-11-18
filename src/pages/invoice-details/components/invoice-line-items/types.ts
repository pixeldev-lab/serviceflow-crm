import type { InvoiceInterface } from '@shared/types';

export interface InvoiceLineItemsPropsInterface {
  invoice: InvoiceInterface;
  taxRateBps: number;
}
