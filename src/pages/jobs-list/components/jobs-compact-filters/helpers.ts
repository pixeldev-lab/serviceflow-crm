import type { JobsListQueryType } from '@shared/schemas';
import type { TeamInterface } from '@shared/types';

import type { ActiveFilterChipInterface } from '@/components';
import { JOB_PRIORITY_LABELS, JOB_STATUS_LABELS } from '@/constants';
import { formatDateRange } from '@/helpers';
import type { SetListParamsType } from '@/hooks';

import { SORT_OPTIONS } from '../../constants';
import { getCrewLabel, getInvoiceLabel } from '../../helpers';
import type { JobsFilterKeyType } from '../../types';

/** Null when the list is sorted by a column that only the table offers. */
export const getSortKey = (params: JobsListQueryType): string | null =>
  SORT_OPTIONS.find(
    (option) =>
      option.sortBy === params.sortBy &&
      // "Open first" has no direction, whatever the URL says.
      (option.sortBy === 'openFirst' || option.sortOrder === params.sortOrder),
  )?.key ?? null;

/** Chips of the filters that are behind the Filters button. */
export const getActiveChips = (
  params: JobsListQueryType,
  setParams: SetListParamsType<JobsListQueryType>,
  team: TeamInterface | undefined,
  filters: JobsFilterKeyType[],
): ActiveFilterChipInterface[] => {
  const dateLabel = formatDateRange(params.dateFrom, params.dateTo);
  const statuses = filters.includes('status') ? params.status : [];
  const invoice = filters.includes('invoice') ? params.invoice : undefined;

  return [
    ...statuses.map((status) => ({
      key: `status-${status}`,
      label: JOB_STATUS_LABELS[status],
      onRemove: () =>
        setParams({ status: params.status.filter((item) => item !== status) }, { replace: true }),
    })),
    ...params.crewId.map((crewId) => ({
      key: `crew-${crewId}`,
      label: getCrewLabel(team, crewId),
      onRemove: () =>
        setParams({ crewId: params.crewId.filter((id) => id !== crewId) }, { replace: true }),
    })),
    ...params.priority.map((priority) => ({
      key: `priority-${priority}`,
      label: `${JOB_PRIORITY_LABELS[priority]} priority`,
      onRemove: () =>
        setParams(
          { priority: params.priority.filter((item) => item !== priority) },
          { replace: true },
        ),
    })),
    ...(dateLabel
      ? [
          {
            key: 'dates',
            label: dateLabel,
            onRemove: () =>
              setParams({ dateFrom: undefined, dateTo: undefined }, { replace: true }),
          },
        ]
      : []),
    ...(invoice
      ? [
          {
            key: 'invoice',
            label: getInvoiceLabel(invoice),
            onRemove: () => setParams({ invoice: undefined }, { replace: true }),
          },
        ]
      : []),
  ];
};
