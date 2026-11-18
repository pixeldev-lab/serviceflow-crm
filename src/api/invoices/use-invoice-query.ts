import { useQuery } from '@tanstack/react-query';

import { fetchInvoice } from './invoices-api';
import { invoicesQueryKeys } from './query-keys';

export const useInvoiceQuery = (invoiceId: string | undefined) =>
  useQuery({
    queryKey: invoicesQueryKeys.detail(invoiceId ?? ''),
    queryFn: ({ signal }) => fetchInvoice(invoiceId ?? '', signal),
    enabled: Boolean(invoiceId),
  });
