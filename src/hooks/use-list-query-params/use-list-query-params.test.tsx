import { jobsListQuerySchema } from '@shared/schemas';
import { act, renderHook } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { MemoryRouter, useLocation, useNavigationType } from 'react-router';
import { describe, expect, it } from 'vitest';

import { useListQueryParams } from './use-list-query-params';

const renderListParams = (initialEntry: string) => {
  const Wrapper = (props: PropsWithChildren) => {
    const { children } = props;

    return <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>;
  };

  return renderHook(
    () => ({
      list: useListQueryParams(jobsListQuerySchema),
      location: useLocation(),
      navigationType: useNavigationType(),
    }),
    { wrapper: Wrapper },
  );
};

const getSearch = (result: ReturnType<typeof renderListParams>['result']) =>
  decodeURIComponent(result.current.location.search);

describe('useListQueryParams', () => {
  it('reads filters from the URL with the shared schema', () => {
    const { result } = renderListParams('/jobs?status=new,scheduled&page=2&sortOrder=asc');

    expect(result.current.list.params).toMatchObject({
      status: ['new', 'scheduled'],
      page: 2,
      sortOrder: 'asc',
    });
    expect(result.current.list.hasActiveFilters).toBe(true);
  });

  it('falls back to defaults for a broken link', () => {
    const { result } = renderListParams('/jobs?page=abc&status=done&pageSize=7');

    expect(result.current.list.params).toMatchObject({ page: 1, pageSize: 20, status: [] });
    expect(result.current.list.hasActiveFilters).toBe(false);
  });

  it('writes a filter, goes back to page 1 and keeps defaults out of the URL', () => {
    const { result } = renderListParams('/jobs?page=4&sortOrder=asc');

    act(() => {
      result.current.list.setParams({ status: ['in_progress'] });
    });

    expect(getSearch(result)).toBe('?status=in_progress&sortOrder=asc');
    expect(result.current.navigationType).toBe('PUSH');
  });

  it('replaces the history entry while typing', () => {
    const { result } = renderListParams('/jobs');

    act(() => {
      result.current.list.setParams({ search: 'patio' }, { replace: true });
    });

    expect(getSearch(result)).toBe('?search=patio');
    expect(result.current.navigationType).toBe('REPLACE');
  });

  it('keeps the page unless the page size changes', () => {
    const { result } = renderListParams('/jobs?status=new');

    act(() => {
      result.current.list.setPage(3);
    });
    expect(getSearch(result)).toBe('?page=3&status=new');

    act(() => {
      result.current.list.setPage(3, 50);
    });
    expect(getSearch(result)).toBe('?pageSize=50&status=new');
  });

  it('counts an optional date filter as active', () => {
    const { result } = renderListParams('/jobs?dateFrom=2026-11-01');

    expect(result.current.list.hasActiveFilters).toBe(true);
  });

  it('resets filters but keeps sorting and page size', () => {
    const { result } = renderListParams(
      '/jobs?status=new&search=oak&dateTo=2026-11-30&page=3&pageSize=50&sortBy=number',
    );

    act(() => {
      result.current.list.resetFilters();
    });

    expect(getSearch(result)).toBe('?pageSize=50&sortBy=number');
    expect(result.current.list.hasActiveFilters).toBe(false);
  });
});
