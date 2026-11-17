import { JOB_PRIORITIES } from '@shared/constants';
import { jobInputBaseSchema, JOB_LIMITS, lineItemInputSchema } from '@shared/schemas';

import { JOB_PRIORITY_LABELS } from '@/constants';
import { createZodRule, formatDuration } from '@/helpers';

import type { LineItemFormValuesInterface } from './types';

const jobFields = jobInputBaseSchema.shape;
const lineItemFields = lineItemInputSchema.shape;

/** One rule per field from the shared schema, so the form and the API agree. */
export const JOB_RULES = {
  clientId: [{ required: true, message: 'Choose a client' }],
  propertyId: [{ required: true, message: 'Choose a property' }],
  title: [createZodRule(jobFields.title)],
  scheduledDate: [{ required: true, message: 'Choose a date' }],
  startTime: [{ required: true, message: 'Choose a start time' }],
  durationMinutes: [createZodRule(jobFields.durationMinutes)],
  notes: [createZodRule(jobFields.notes)],
};

export const LINE_ITEM_RULES = {
  serviceId: [{ required: true, message: 'Choose a service' }],
  quantity: [createZodRule(lineItemFields.quantity)],
};

export const PRIORITY_SEGMENTS = JOB_PRIORITIES.map((priority) => ({
  value: priority,
  label: JOB_PRIORITY_LABELS[priority],
}));

/** 15 minutes to 10 hours in 15-minute steps. */
export const DURATION_OPTIONS = Array.from(
  {
    length:
      (JOB_LIMITS.maxDurationMinutes - JOB_LIMITS.minDurationMinutes) /
        JOB_LIMITS.durationStepMinutes +
      1,
  },
  (_, index) => {
    const minutes = JOB_LIMITS.minDurationMinutes + index * JOB_LIMITS.durationStepMinutes;

    return { value: minutes, label: formatDuration(minutes) };
  },
);

export const DEFAULT_DURATION_MINUTES = 60;

export const DEFAULT_START_TIME = '08:00';

export const EMPTY_LINE_ITEM: LineItemFormValuesInterface = { quantity: '1' };

/** Value for "no crew" in the crew select (Select cannot hold null as an option value). */
export const NO_CREW_VALUE = '';

export const TIME_FORMAT = 'HH:mm';

export const DATE_FORMAT = 'YYYY-MM-DD';
