import type { ClientInputType, ClientsListQueryType } from '@shared/schemas';

/** List filters without pagination, for the infinite (mobile) list. */
export type ClientsFiltersType = Omit<ClientsListQueryType, 'page' | 'pageSize'>;

export interface SaveClientVariablesInterface {
  /** Absent when creating a client. */
  clientId?: string;
  input: ClientInputType;
}
