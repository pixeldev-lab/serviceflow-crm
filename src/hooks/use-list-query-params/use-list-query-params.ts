import { toSearchParams } from '@shared/helpers';
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { z } from 'zod';

import { NON_FILTER_KEYS } from './constants';
import { isSameValue, omitDefaults } from './helpers';
import type {
  ListParamsType,
  ListQueryParamsResultInterface,
  SetListParamsOptionsInterface,
} from './types';

/**
 * List state (filters, sorting, pagination) stored in the URL, parsed with the same
 * shared schema the API uses. Reload and shared links restore the exact view.
 */
export const useListQueryParams = <Schema extends z.ZodType<ListParamsType>>(
  schema: Schema,
): ListQueryParamsResultInterface<z.infer<Schema>> => {
  const [searchParams, setSearchParams] = useSearchParams();
  const defaults = useMemo(() => schema.parse({}), [schema]);
  const params = useMemo(
    () => schema.parse(Object.fromEntries(searchParams)),
    [schema, searchParams],
  );

  const setParams = useCallback(
    (patch: Partial<z.infer<Schema>>, options: SetListParamsOptionsInterface = {}) => {
      const { resetPage = true, replace = false } = options;
      const next = { ...params, ...patch, ...(resetPage ? { page: 1 } : {}) };

      setSearchParams(toSearchParams(omitDefaults(next, defaults)), { replace });
    },
    [defaults, params, setSearchParams],
  );

  const setPage = useCallback(
    (page: number, pageSize?: number) => {
      const isPageSizeChanged = pageSize !== undefined && pageSize !== params.pageSize;

      setParams(
        { page: isPageSizeChanged ? 1 : page, pageSize: pageSize ?? params.pageSize } as Partial<
          z.infer<Schema>
        >,
        { resetPage: false },
      );
    },
    [params.pageSize, setParams],
  );

  const resetFilters = useCallback(() => {
    const kept = Object.fromEntries(
      NON_FILTER_KEYS.filter((key) => key !== 'page').map((key) => [key, params[key]]),
    );

    setSearchParams(toSearchParams(omitDefaults({ ...defaults, ...kept }, defaults)));
  }, [defaults, params, setSearchParams]);

  // Optional params are absent from parsed defaults, so check keys from both objects.
  const hasActiveFilters = [...new Set([...Object.keys(defaults), ...Object.keys(params)])].some(
    (key) => !NON_FILTER_KEYS.includes(key) && !isSameValue(params[key], defaults[key]),
  );

  return { params, setParams, setPage, resetFilters, hasActiveFilters };
};
