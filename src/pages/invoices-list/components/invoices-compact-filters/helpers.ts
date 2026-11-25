import type { InvoicesListQueryType } from '@shared/schemas';

import type { ActiveFilterChipInterface } from '@/components';
import { INVOICE_STATUS_LABELS } from '@/constants';
import { formatDateRange } from '@/helpers';
import type { SetListParamsType } from '@/hooks';

import { NO_PAID_DATES, SORT_OPTIONS } from '../../constants';
import { toPaidDatesPatch, toStatusPatch } from '../../helpers';

/** Null when the list is sorted by a column that only the table offers. */
export const getSortKey = (params: InvoicesListQueryType): string | null =>
  SORT_OPTIONS.find(
    (option) =>
      option.sortBy === params.sortBy &&
      // "Unpaid first" has no direction, whatever the URL says.
      (option.sortBy === 'unpaidFirst' || option.sortOrder === params.sortOrder),
  )?.key ?? null;

export const getActiveChips = (
  params: InvoicesListQueryType,
  setParams: SetListParamsType<InvoicesListQueryType>,
): ActiveFilterChipInterface[] => {
  const dateLabel = formatDateRange(params.paidFrom, params.paidTo);

  return [
    ...params.status.map((status) => ({
      key: `status-${status}`,
      label: INVOICE_STATUS_LABELS[status],
      onRemove: () =>
        setParams(toStatusPatch(params.status.filter((item) => item !== status)), {
          replace: true,
        }),
    })),
    ...(dateLabel
      ? [
          {
            key: 'paid-dates',
            label: `Paid ${dateLabel}`,
            onRemove: () => setParams(toPaidDatesPatch(NO_PAID_DATES), { replace: true }),
          },
        ]
      : []),
  ];
};
