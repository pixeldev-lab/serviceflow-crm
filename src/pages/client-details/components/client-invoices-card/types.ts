import type { ClientInvoiceSummaryInterface } from '@shared/types';

import type { BackLinkStateInterface } from '@/hooks';

export interface ClientInvoicesCardPropsInterface {
  invoices: ClientInvoiceSummaryInterface[];
  /** Route state for the row links, so the next page returns to this client. */
  linkState: BackLinkStateInterface;
}
