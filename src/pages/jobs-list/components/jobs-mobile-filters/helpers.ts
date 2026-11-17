import type { JobsListQueryType } from '@shared/schemas';
import type { TeamInterface } from '@shared/types';

import type { ActiveFilterChipInterface } from '@/components';
import { JOB_PRIORITY_LABELS } from '@/constants';
import type { SetListParamsType } from '@/hooks';

import { SORT_OPTIONS } from '../../constants';
import { formatDateRange, getCrewLabel } from '../../helpers';

export const getSortKey = (params: JobsListQueryType): string =>
  SORT_OPTIONS.find(
    (option) => option.sortBy === params.sortBy && option.sortOrder === params.sortOrder,
  )?.key ?? 'date-desc';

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
