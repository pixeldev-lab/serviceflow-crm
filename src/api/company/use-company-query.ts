import { useQuery } from '@tanstack/react-query';

import { fetchCompany } from './company-api';
import { companyQueryKeys } from './query-keys';

export const useCompanyQuery = () =>
  useQuery({
    queryKey: companyQueryKeys.all,
    queryFn: ({ signal }) => fetchCompany(signal),
  });
