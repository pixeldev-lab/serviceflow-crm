import { useMutation, useQueryClient } from '@tanstack/react-query';

import { invoicesQueryKeys } from '../invoices';
import { updateCompany } from './company-api';
import { companyQueryKeys } from './query-keys';

/** Saves the company profile; invoice details show the company, so they refetch. */
export const useSaveCompanyMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateCompany,
    onSuccess: async (company) => {
      queryClient.setQueryData(companyQueryKeys.all, company);
      await queryClient.invalidateQueries({ queryKey: invoicesQueryKeys.all });
    },
  });
};
