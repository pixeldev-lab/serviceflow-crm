import type { InvoicesListQueryType } from '@shared/schemas';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchInvoices } from './invoices-api';
import { invoicesQueryKeys } from './query-keys';

/** Paginated list (desktop); keeps the previous page on screen while the next one loads. */
export const useInvoicesQuery = (params: InvoicesListQueryType, isEnabled = true) =>
  useQuery({
    queryKey: invoicesQueryKeys.list(params),
    queryFn: ({ signal }) => fetchInvoices(params, signal),
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  });
