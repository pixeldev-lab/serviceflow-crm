import type { ClientListItemInterface } from './client.ts';
import type { InvoiceListItemInterface } from './invoice.ts';
import type { JobListItemInterface } from './job.ts';

/** The first records of a group and how many match in all (the list's total for the same search). */
export interface SearchGroupInterface<ItemType> {
  items: ItemType[];
  total: number;
}

export interface SearchResultsInterface {
  clients: SearchGroupInterface<ClientListItemInterface>;
  jobs: SearchGroupInterface<JobListItemInterface>;
  invoices: SearchGroupInterface<InvoiceListItemInterface>;
}
