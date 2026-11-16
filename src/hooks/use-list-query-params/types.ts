import type { SearchParamsRecordType } from '@shared/helpers';

export interface SetListParamsOptionsInterface {
  /** Go back to page 1; on by default, since filters change the result set. */
  resetPage?: boolean;
  /** Replace the history entry instead of pushing, e.g. while typing in search. */
  replace?: boolean;
}

export type ListParamsType = SearchParamsRecordType & {
  page: number;
  pageSize: number;
};

export type SetListParamsType<ParamsType extends ListParamsType> = (
  patch: Partial<ParamsType>,
  options?: SetListParamsOptionsInterface,
) => void;

export interface ListQueryParamsResultInterface<ParamsType extends ListParamsType> {
  params: ParamsType;
  setParams: SetListParamsType<ParamsType>;
  setPage: (page: number, pageSize?: number) => void;
  resetFilters: () => void;
  /** True when any filter differs from its default (pagination and sorting excluded). */
  hasActiveFilters: boolean;
}
