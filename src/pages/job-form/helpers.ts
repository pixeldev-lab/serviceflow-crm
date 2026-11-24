import { estimateJobDuration } from '@shared/helpers';
import { type JobInputType, UNASSIGNED_CREW_ID } from '@shared/schemas';
import type { JobDetailsInterface, LineItemInterface, ServiceInterface } from '@shared/types';
import dayjs from 'dayjs';

import {
  DATE_FORMAT,
  DEFAULT_DURATION_MINUTES,
  DEFAULT_START_TIME,
  EMPTY_LINE_ITEM,
  TIME_FORMAT,
} from './constants';
import type {
  JobFormPrefillInterface,
  JobFormValuesInterface,
  LineItemFormValuesInterface,
} from './types';

const toTime = (time: string) => dayjs(`2000-01-01T${time}`);

export const getPrefill = (searchParams: URLSearchParams): JobFormPrefillInterface => ({
  clientId: searchParams.get('clientId') ?? undefined,
  date: searchParams.get('date') ?? undefined,
  time: searchParams.get('time') ?? undefined,
  crewId: searchParams.get('crewId') ?? undefined,
});

export const getNewJobValues = (prefill: JobFormPrefillInterface): JobFormValuesInterface => ({
  clientId: prefill.clientId,
  propertyId: undefined,
  crewId: prefill.crewId === UNASSIGNED_CREW_ID ? null : prefill.crewId,
  title: '',
  scheduledDate: prefill.date && dayjs(prefill.date).isValid() ? dayjs(prefill.date) : dayjs(),
  startTime: toTime(
    prefill.time && /^\d{2}:\d{2}$/.test(prefill.time) ? prefill.time : DEFAULT_START_TIME,
  ),
  durationMinutes: DEFAULT_DURATION_MINUTES,
  priority: 'medium',
  lineItems: [{ ...EMPTY_LINE_ITEM }],
  notes: '',
});

export const toFormValues = (details: JobDetailsInterface): JobFormValuesInterface => ({
  clientId: details.job.clientId,
  propertyId: details.job.propertyId,
  crewId: details.job.crewId,
  title: details.job.title,
  scheduledDate: dayjs(details.job.scheduledDate),
  startTime: toTime(details.job.startTime),
  durationMinutes: details.job.durationMinutes,
  priority: details.job.priority,
  lineItems: details.job.lineItems.map((item) => ({
    serviceId: item.serviceId,
    quantity: String(item.quantity),
  })),
  notes: details.job.notes,
});

/**
 * Form values → API input before schema validation (dates and times become strings).
 * `allowOverlap` is not a field: it is added when the user confirms an overlap.
 */
export const toJobInputValues = (
  values: JobFormValuesInterface,
): Record<Exclude<keyof JobInputType, 'allowOverlap'>, unknown> => ({
  clientId: values.clientId,
  propertyId: values.propertyId,
  crewId: values.crewId || null,
  title: values.title,
  scheduledDate: values.scheduledDate?.format(DATE_FORMAT),
  startTime: values.startTime?.format(TIME_FORMAT),
  durationMinutes: values.durationMinutes,
  priority: values.priority,
  lineItems: values.lineItems,
  notes: values.notes,
});

const toQuantity = (value: LineItemFormValuesInterface['quantity']): number => {
  const quantity = Number(value);

  return Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
};

/** Estimate from the chosen services; `null` until one is chosen and the catalog is loaded. */
export const getEstimatedDuration = (
  lineItems: (LineItemFormValuesInterface | undefined)[],
  services: ServiceInterface[],
): number | null =>
  estimateJobDuration(
    lineItems.flatMap((item) => {
      const service = services.find((candidate) => candidate.id === item?.serviceId);

      return item && service
        ? [{ durationMinutes: service.durationMinutes, quantity: toQuantity(item.quantity) }]
        : [];
    }),
  );

/** Unit price shown for a line: the job's saved price, else today's catalog price. */
export const getUnitPriceCents = (
  serviceId: string | undefined,
  services: Map<string, ServiceInterface>,
  savedItems: LineItemInterface[],
): number | null => {
  if (!serviceId) {
    return null;
  }

  return (
    savedItems.find((item) => item.serviceId === serviceId)?.unitPriceCents ??
    services.get(serviceId)?.unitPriceCents ??
    null
  );
};

export const getLineTotalCents = (
  item: LineItemFormValuesInterface | undefined,
  services: Map<string, ServiceInterface>,
  savedItems: LineItemInterface[],
): number => {
  const unitPriceCents = getUnitPriceCents(item?.serviceId, services, savedItems);

  return unitPriceCents === null || !item
    ? 0
    : Math.round(unitPriceCents * toQuantity(item.quantity));
};
