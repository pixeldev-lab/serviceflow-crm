import { useMutation, useQueryClient } from '@tanstack/react-query';

import { onInvoiceSaved } from './helpers';
import { undoInvoicePayment } from './invoices-api';

export const useUndoInvoicePaymentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invoiceId: string) => undoInvoicePayment(invoiceId),
    onSuccess: (details) => onInvoiceSaved(queryClient, details),
  });
};
