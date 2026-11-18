import { useMutation, useQueryClient } from '@tanstack/react-query';

import { dashboardQueryKeys } from '../dashboard';
import { servicesQueryKeys } from './query-keys';
import { createService, updateService } from './services-api';
import type { SaveServiceVariablesInterface } from './types';

/**
 * Creates or updates a catalog service. Every services list refetches (the job form included);
 * the dashboard groups revenue by service category, so it refetches too.
 */
export const useSaveServiceMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serviceId, input }: SaveServiceVariablesInterface) =>
      serviceId ? updateService(serviceId, input) : createService(input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: servicesQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all }),
      ]),
  });
};
