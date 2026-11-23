import { useMutation, useQueryClient } from '@tanstack/react-query';

import { onInvoiceSaved, refreshOnConflict } from './helpers';
import { payInvoice } from './invoices-api';
import type { PayInvoiceVariablesInterface } from './types';

export const usePayInvoiceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ invoiceId, input }: PayInvoiceVariablesInterface) =>
      payInvoice(invoiceId, input),
    onSuccess: (details) => onInvoiceSaved(queryClient, details),
    onError: (error) => refreshOnConflict(queryClient, error),
  });
};
