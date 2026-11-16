import { QueryClientProvider } from '@tanstack/react-query';
import { Suspense } from 'react';

import { queryClient } from '../query-client';
import { ReactQueryDevtools } from './constants';
import type { QueryProviderPropsInterface } from './types';

export const QueryProvider = (props: QueryProviderPropsInterface) => {
  const { children } = props;

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {ReactQueryDevtools && (
        <Suspense fallback={null}>
          <ReactQueryDevtools buttonPosition="bottom-right" />
        </Suspense>
      )}
    </QueryClientProvider>
  );
};
