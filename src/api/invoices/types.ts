import type { InvoicePaymentInputType, InvoicesListQueryType } from '@shared/schemas';

/** List filters without pagination, for the infinite (mobile) list. */
export type InvoicesFiltersType = Omit<InvoicesListQueryType, 'page' | 'pageSize'>;

export interface PayInvoiceVariablesInterface {
  invoiceId: string;
  input: InvoicePaymentInputType;
}
