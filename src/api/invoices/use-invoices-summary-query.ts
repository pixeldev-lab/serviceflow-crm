import { useQuery } from '@tanstack/react-query';

import { fetchInvoicesSummary } from './invoices-api';
import { invoicesQueryKeys } from './query-keys';

export const useInvoicesSummaryQuery = () =>
  useQuery({
    queryKey: invoicesQueryKeys.summary(),
    queryFn: ({ signal }) => fetchInvoicesSummary(signal),
  });
