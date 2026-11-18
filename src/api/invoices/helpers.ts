import type { QueryClient } from '@tanstack/react-query';
import type { InvoiceDetailsInterface } from '@shared/types';

import { clientsQueryKeys } from '../clients';
import { jobsQueryKeys } from '../jobs';
import { invoicesQueryKeys } from './query-keys';

/**
 * Invoices appear in invoice lists and the summary, on job details (invoice card, list
 * `invoiceId`) and on client details (invoices, lifetime value), so refresh all of them.
 */
export const onInvoiceSaved = async (
  queryClient: QueryClient,
  details: InvoiceDetailsInterface,
) => {
  queryClient.setQueryData(invoicesQueryKeys.detail(details.invoice.id), details);
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: invoicesQueryKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: invoicesQueryKeys.summary() }),
    queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: clientsQueryKeys.all }),
  ]);
};
