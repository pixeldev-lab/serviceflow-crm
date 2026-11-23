import { UNASSIGNED_CREW_ID } from '@shared/schemas';
import type { JobsListQueryType } from '@shared/schemas';
import type { TeamInterface } from '@shared/types';
import dayjs from 'dayjs';

import type { JobsBoardFiltersType, JobsFiltersType } from '@/api';

import { DATE_PRESETS, UNASSIGNED_LABEL } from './constants';
import type { DatePresetInterface, DateRangeInterface } from './types';

const DATE_FORMAT = 'YYYY-MM-DD';

export const toJobsFilters = (params: JobsListQueryType): JobsFiltersType => ({
  search: params.search,
  status: params.status,
  priority: params.priority,
  crewId: params.crewId,
  dateFrom: params.dateFrom,
  dateTo: params.dateTo,
  sortBy: params.sortBy,
  sortOrder: params.sortOrder,
});

/** Filters the list and the board share; the board columns are the statuses. */
export const toBoardFilters = (params: JobsListQueryType): JobsBoardFiltersType => ({
  search: params.search,
  priority: params.priority,
  crewId: params.crewId,
  dateFrom: params.dateFrom,
  dateTo: params.dateTo,
});

/** Filters only (no paging or sorting), used to reset the selection when they change. */
export const getFiltersKey = (params: JobsListQueryType): string =>
  JSON.stringify([
    params.search,
    params.status,
    params.priority,
    params.crewId,
    params.dateFrom,
    params.dateTo,
  ]);

export const getCrewOptions = (team: TeamInterface | undefined) => [
  ...(team?.crews ?? []).map((crew) => ({ value: crew.id, label: crew.name })),
  { value: UNASSIGNED_CREW_ID, label: UNASSIGNED_LABEL },
];

export const getCrewLabel = (team: TeamInterface | undefined, crewId: string): string =>
  crewId === UNASSIGNED_CREW_ID
    ? UNASSIGNED_LABEL
    : (team?.crews.find((crew) => crew.id === crewId)?.name ?? crewId);

export const toPresetRange = (preset: DatePresetInterface): DateRangeInterface => ({
  dateFrom:
    preset.fromDays === null ? undefined : dayjs().add(preset.fromDays, 'day').format(DATE_FORMAT),
  dateTo:
    preset.toDays === null ? undefined : dayjs().add(preset.toDays, 'day').format(DATE_FORMAT),
});

export const getActivePreset = (params: JobsListQueryType): DatePresetInterface | undefined =>
  DATE_PRESETS.find((preset) => {
    const range = toPresetRange(preset);

    return range.dateFrom === params.dateFrom && range.dateTo === params.dateTo;
  });

const SHORT_DATE = 'MMM D';

/** "Nov 17 – Nov 24", "From Nov 17", "Until Nov 24". */
export const formatDateRange = (dateFrom?: string, dateTo?: string): string | null => {
  if (dateFrom && dateTo) {
    return dateFrom === dateTo
      ? dayjs(dateFrom).format(SHORT_DATE)
      : `${dayjs(dateFrom).format(SHORT_DATE)} – ${dayjs(dateTo).format(SHORT_DATE)}`;
  }

  if (dateFrom) {
    return `From ${dayjs(dateFrom).format(SHORT_DATE)}`;
  }

  return dateTo ? `Until ${dayjs(dateTo).format(SHORT_DATE)}` : null;
};

export const toDateValue = (value: string | undefined) => (value ? dayjs(value) : null);

export const fromDateValue = (value: dayjs.Dayjs | null | undefined): string | undefined =>
  value ? value.format(DATE_FORMAT) : undefined;
