import type { InvoicesFiltersPropsInterface } from '../../types';

export interface InvoicesMobileFiltersPropsInterface extends InvoicesFiltersPropsInterface {
  resultCount: number | null;
  isCountLoading: boolean;
}
