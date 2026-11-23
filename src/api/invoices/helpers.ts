import type { QueryClient } from '@tanstack/react-query';
import type { InvoiceDetailsInterface } from '@shared/types';

import { isApiRequestError } from '../client';
import { clientsQueryKeys } from '../clients';
import { dashboardQueryKeys } from '../dashboard';
import { jobsQueryKeys } from '../jobs';
import { invoicesQueryKeys } from './query-keys';

/** Everything that shows invoice data except the invoice's own details. */
export const invalidateInvoiceRelatedQueries = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: invoicesQueryKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: invoicesQueryKeys.summary() }),
    queryClient.invalidateQueries({ queryKey: jobsQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: clientsQueryKeys.all }),
    queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
  ]);

/**
 * Invoices appear in invoice lists and the summary, on job details (invoice card, list
 * `invoiceId`), on client details (invoices, lifetime value) and on the dashboard (revenue,
 * overdue, activity), so refresh all of them.
 */
export const onInvoiceSaved = async (
  queryClient: QueryClient,
  details: InvoiceDetailsInterface,
) => {
  queryClient.setQueryData(invoicesQueryKeys.detail(details.invoice.id), details);
  await invalidateInvoiceRelatedQueries(queryClient);
};

/** Refused in the current state: the invoice was changed elsewhere, so show what it is now. */
export const refreshOnConflict = (queryClient: QueryClient, error: Error) => {
  if (isApiRequestError(error) && error.code === 'CONFLICT') {
    void queryClient.invalidateQueries({ queryKey: invoicesQueryKeys.all });
  }
};
