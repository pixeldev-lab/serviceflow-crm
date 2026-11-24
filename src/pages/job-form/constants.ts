import { JOB_PRIORITIES } from '@shared/constants';
import { jobInputBaseSchema, lineItemInputSchema } from '@shared/schemas';
import type { FormRule } from 'antd';

import { JOB_PRIORITY_LABELS } from '@/constants';
import { createZodRule } from '@/helpers';

import type { JobFormValuesInterface, LineItemFormValuesInterface } from './types';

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

/** A new job asks for a choice, so the crew is not skipped by accident; unassigned is one. */
export const CREW_CHOICE_RULE: FormRule = {
  validator: (_rule, crewId: JobFormValuesInterface['crewId']) =>
    crewId === undefined
      ? Promise.reject(new Error('Choose a crew or “Unassigned”'))
      : Promise.resolve(),
};

/** A scheduled job cannot lose its crew. */
export const CREW_REQUIRED_RULE: FormRule = {
  required: true,
  message: 'A scheduled job needs a crew',
};

export const LINE_ITEM_RULES = {
  serviceId: [{ required: true, message: 'Choose a service' }],
  quantity: [createZodRule(lineItemFields.quantity)],
};

export const PRIORITY_SEGMENTS = JOB_PRIORITIES.map((priority) => ({
  value: priority,
  label: JOB_PRIORITY_LABELS[priority],
}));

export const DEFAULT_DURATION_MINUTES = 60;

export const DEFAULT_START_TIME = '08:00';

export const EMPTY_LINE_ITEM: LineItemFormValuesInterface = { quantity: '1' };

/** Value for "no crew" in the crew select (Select cannot hold null as an option value). */
export const NO_CREW_VALUE = '';

export const TIME_FORMAT = 'HH:mm';

export const DATE_FORMAT = 'YYYY-MM-DD';

/** Id of the client select (antd uses the field's name). */
export const CLIENT_FIELD_ID = 'clientId';

export const NEW_CLIENT_BUTTON_ID = 'new-client-button';
