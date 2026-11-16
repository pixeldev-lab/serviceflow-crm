export interface PaginatedResponseInterface<ItemType> {
  items: ItemType[];
  total: number;
  page: number;
  pageSize: number;
}
