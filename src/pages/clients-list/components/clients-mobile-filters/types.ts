import type { ClientsFiltersPropsInterface } from '../../types';

export interface ClientsMobileFiltersPropsInterface extends ClientsFiltersPropsInterface {
  resultCount: number | null;
  isCountLoading: boolean;
}
