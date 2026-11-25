import type { ClientsFiltersPropsInterface } from '../../types';

export interface ClientsCompactFiltersPropsInterface extends ClientsFiltersPropsInterface {
  resultCount: number | null;
  isCountLoading: boolean;
}
