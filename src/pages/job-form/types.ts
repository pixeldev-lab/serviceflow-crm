import type { JobPriorityType } from '@shared/types';
import type { Dayjs } from 'dayjs';

export interface LineItemFormValuesInterface {
  serviceId?: string;
  /** Text from the input; the schema turns it into a number. */
  quantity: string | number;
}

export interface JobFormValuesInterface {
  clientId?: string;
  propertyId?: string;
  /** Null: unassigned on purpose; undefined until a new job's crew is chosen. */
  crewId?: string | null;
  title: string;
  scheduledDate: Dayjs | null;
  startTime: Dayjs | null;
  durationMinutes: number;
  priority: JobPriorityType;
  lineItems: LineItemFormValuesInterface[];
  notes: string;
}

/** Values a link can prefill: from a client page or a schedule slot. */
export interface JobFormPrefillInterface {
  clientId?: string;
  date?: string;
  time?: string;
  /** A crew id or `UNASSIGNED_CREW_ID`. */
  crewId?: string;
}
