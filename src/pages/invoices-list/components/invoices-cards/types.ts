import type { InvoiceListItemInterface } from '@shared/types';

export interface InvoicesCardsPropsInterface {
  invoices: InvoiceListItemInterface[];
  total: number;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
}
