import { useMutation, useQueryClient } from '@tanstack/react-query';

import { onInvoiceSaved } from './helpers';
import { updateInvoice } from './invoices-api';
import type { UpdateInvoiceVariablesInterface } from './types';

export const useUpdateInvoiceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ invoiceId, input }: UpdateInvoiceVariablesInterface) =>
      updateInvoice(invoiceId, input),
    onSuccess: (details) => onInvoiceSaved(queryClient, details),
  });
};
