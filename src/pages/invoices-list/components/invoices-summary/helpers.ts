import type { InvoicesListQueryType } from '@shared/schemas';
import type { InvoiceStatusType } from '@shared/types';

import { NO_PAID_DATES, PAID_PRESETS } from '../../constants';
import type { InvoicesFilterPatchType } from '../../types';
import type { SummaryCardInterface } from './types';

const isSameStatuses = (first: InvoiceStatusType[], second: InvoiceStatusType[]) =>
  first.length === second.length && first.every((status) => second.includes(status));

/** The list filter that shows exactly the invoices the card counts. */
export const getCardFilter = (
  card: SummaryCardInterface,
  today: string,
): InvoicesFilterPatchType => ({
  status: card.statuses,
  ...NO_PAID_DATES,
  ...PAID_PRESETS.find((preset) => preset.key === card.paidPreset)?.getDates(today),
});

export const isCardActive = (
  card: SummaryCardInterface,
  params: InvoicesListQueryType,
  today: string,
): boolean => {
  const filter = getCardFilter(card, today);

  return (
    isSameStatuses(card.statuses, params.status) &&
    filter.paidFrom === params.paidFrom &&
    filter.paidTo === params.paidTo
  );
};
