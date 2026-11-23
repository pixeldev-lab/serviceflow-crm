import type { InvoiceListItemInterface } from '@shared/types';

import type { PayInvoiceHandlerType } from '../../types';

export interface InvoiceStatusControlPropsInterface {
  invoice: InvoiceListItemInterface;
  /** "Paid" was chosen: the caller asks for the payment date. */
  onPayRequest: PayInvoiceHandlerType;
}
