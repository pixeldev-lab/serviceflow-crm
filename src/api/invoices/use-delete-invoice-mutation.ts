import { useMutation, useQueryClient } from '@tanstack/react-query';

import { invalidateInvoiceRelatedQueries, removeQueryWhenUnused } from './helpers';
import { deleteInvoice } from './invoices-api';
import { invoicesQueryKeys } from './query-keys';

/** The deleted draft's details go with its page, so going back to it shows "not found". */
export const useDeleteInvoiceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invoiceId: string) => deleteInvoice(invoiceId),
    onSuccess: async (_data, invoiceId) => {
      removeQueryWhenUnused(queryClient, invoicesQueryKeys.detail(invoiceId));
      await invalidateInvoiceRelatedQueries(queryClient);
    },
  });
};
