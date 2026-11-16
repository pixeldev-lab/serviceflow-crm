import type { ClientListItemInterface } from '@shared/types';

export interface ClientsCardsPropsInterface {
  clients: ClientListItemInterface[];
  total: number;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
}
