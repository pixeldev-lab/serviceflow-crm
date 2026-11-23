import type { JobsListQueryType } from '@shared/schemas';
import type { TeamInterface } from '@shared/types';

import type { ActiveFilterChipInterface } from '@/components';
import { JOB_PRIORITY_LABELS } from '@/constants';
import { formatDateRange } from '@/helpers';
import type { SetListParamsType } from '@/hooks';

import { SORT_OPTIONS } from '../../constants';
import { getCrewLabel } from '../../helpers';

/** Null when the list is sorted by a column that only the table offers. */
export const getSortKey = (params: JobsListQueryType): string | null =>
  SORT_OPTIONS.find(
    (option) =>
      option.sortBy === params.sortBy &&
      // "Open first" has no direction, whatever the URL says.
      (option.sortBy === 'openFirst' || option.sortOrder === params.sortOrder),
  )?.key ?? null;

/** Chips for the sheet filters; status has its own chip row above the list. */
export const getActiveChips = (
  params: JobsListQueryType,
  setParams: SetListParamsType<JobsListQueryType>,
  team: TeamInterface | undefined,
): ActiveFilterChipInterface[] => {
  const dateLabel = formatDateRange(params.dateFrom, params.dateTo);

  return [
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
  ];
};
