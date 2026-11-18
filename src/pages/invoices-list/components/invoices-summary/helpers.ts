import type { InvoiceStatusType } from '@shared/types';

/** The card is active when the list filter is exactly its statuses. */
export const isSameStatuses = (first: InvoiceStatusType[], second: InvoiceStatusType[]) =>
  first.length === second.length && first.every((status) => second.includes(status));
