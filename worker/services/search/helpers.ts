import type { PaginatedResponseInterface, SearchGroupInterface } from '@shared/types';

export const toSearchGroup = <ItemType>(
  page: PaginatedResponseInterface<ItemType>,
): SearchGroupInterface<ItemType> => ({ items: page.items, total: page.total });
