import { useMutation, useQueryClient } from '@tanstack/react-query';

import { onInvoiceSaved } from './helpers';
import { createInvoice } from './invoices-api';

export const useCreateInvoiceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (jobId: string) => createInvoice(jobId),
    onSuccess: (details) => onInvoiceSaved(queryClient, details),
  });
};
