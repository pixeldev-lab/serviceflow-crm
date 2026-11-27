import { UNASSIGNED_CREW_ID } from '@shared/schemas';
import type { JobsListQueryType } from '@shared/schemas';
import type { JobInvoiceFilterType, TeamInterface } from '@shared/types';
import dayjs from 'dayjs';

import type { JobsBoardFiltersType, JobsFiltersType } from '@/api';

import { DATE_PRESETS, INVOICE_OPTIONS, UNASSIGNED_LABEL } from './constants';
import type {
  DatePresetInterface,
  DateRangeInterface,
  JobsBoardColumnsType,
  JobsFilterKeyType,
} from './types';

const DATE_FORMAT = 'YYYY-MM-DD';

export const toJobsFilters = (params: JobsListQueryType): JobsFiltersType => ({
  search: params.search,
  status: params.status,
  priority: params.priority,
  crewId: params.crewId,
  dateFrom: params.dateFrom,
  dateTo: params.dateTo,
  invoice: params.invoice,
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

/** True once every column has loaded and none has jobs. */
export const isBoardEmpty = (columns: JobsBoardColumnsType): boolean =>
  Object.values(columns).every((query) => query.data?.pages[0]?.total === 0);

/** Filters only (no paging or sorting), used to reset the selection when they change. */
export const getFiltersKey = (params: JobsListQueryType): string =>
  JSON.stringify([
    params.search,
    params.status,
    params.priority,
    params.crewId,
    params.dateFrom,
    params.dateTo,
    params.invoice,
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

export const getResetPatch = (filters: JobsFilterKeyType[]): Partial<JobsListQueryType> => ({
  ...(filters.includes('status') && { status: [] }),
  ...(filters.includes('crew') && { crewId: [] }),
  ...(filters.includes('priority') && { priority: [] }),
  ...(filters.includes('dates') && { dateFrom: undefined, dateTo: undefined }),
  ...(filters.includes('invoice') && { invoice: undefined }),
});

export const getInvoiceLabel = (invoice: JobInvoiceFilterType): string =>
  INVOICE_OPTIONS.find((option) => option.value === invoice)?.label ?? invoice;
