import type { InvoicesFiltersPropsInterface } from '../../types';

export interface InvoicesCompactFiltersPropsInterface extends InvoicesFiltersPropsInterface {
  resultCount: number | null;
  isCountLoading: boolean;
}
