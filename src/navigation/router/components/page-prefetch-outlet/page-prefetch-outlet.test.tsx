import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { createTestQueryClient } from '@/testing';

import { schedulePagePrefetch } from '../../helpers';
import { PagePrefetchOutlet } from './page-prefetch-outlet';

vi.mock('../../helpers', () => ({ schedulePagePrefetch: vi.fn(() => () => undefined) }));

const FirstPage = () => {
  const { data } = useQuery({
    queryKey: ['first-page'],
    queryFn: () => new Promise<string>(() => undefined),
  });

  return <p>{data ?? 'Loading the first page'}</p>;
};

describe('PagePrefetchOutlet', () => {
  it('schedules the prefetch once the first page has started its requests', async () => {
    const queryClient = createTestQueryClient();
    let fetchingAtSchedule = -1;

    vi.mocked(schedulePagePrefetch).mockImplementation(() => {
      fetchingAtSchedule = queryClient.isFetching();

      return () => undefined;
    });

    const router = createMemoryRouter([
      { element: <PagePrefetchOutlet />, children: [{ path: '/', element: <FirstPage /> }] },
    ]);

    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Loading the first page')).toBeInTheDocument();
    expect(schedulePagePrefetch).toHaveBeenCalledOnce();
    expect(fetchingAtSchedule).toBe(1);
  });
});
