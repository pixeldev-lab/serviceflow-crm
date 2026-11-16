import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createClient, updateClient } from './clients-api';
import { clientsQueryKeys } from './query-keys';
import type { SaveClientVariablesInterface } from './types';

/** Creates or updates a client, then refreshes lists and tags. */
export const useSaveClientMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ clientId, input }: SaveClientVariablesInterface) =>
      clientId ? updateClient(clientId, input) : createClient(input),
    onSuccess: async (details) => {
      queryClient.setQueryData(clientsQueryKeys.detail(details.client.id), details);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: clientsQueryKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: clientsQueryKeys.tags() }),
      ]);
    },
  });
};
