import type { InvoiceListItemInterface } from '@shared/types';

import type { PayInvoiceHandlerType } from '../../types';

export interface InvoicesCardsPropsInterface {
  invoices: InvoiceListItemInterface[];
  total: number;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  onPayRequest: PayInvoiceHandlerType;
}
