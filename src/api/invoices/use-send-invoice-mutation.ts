import { useMutation, useQueryClient } from '@tanstack/react-query';

import { onInvoiceSaved, refreshOnConflict } from './helpers';
import { sendInvoice } from './invoices-api';

export const useSendInvoiceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invoiceId: string) => sendInvoice(invoiceId),
    onSuccess: (details) => onInvoiceSaved(queryClient, details),
    onError: (error) => refreshOnConflict(queryClient, error),
  });
};
