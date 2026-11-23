import type { CrewInterface, JobListItemInterface } from '@shared/types';
import type { Dayjs } from 'dayjs';

import type { MoveJobVariablesInterface } from '@/api';

/** Starts a move unless the user declines an overlap; resolves whether it started. */
export type MoveJobRequestType = (variables: MoveJobVariablesInterface) => Promise<boolean>;

export interface MoveJobModalPropsInterface {
  job: JobListItemInterface;
  crews: CrewInterface[];
  /** Asks about crew overlaps first; the dialog stays open when the user declines. */
  onMove: MoveJobRequestType;
  onClose: () => void;
}

export interface MoveJobFormValuesInterface {
  scheduledDate: Dayjs | null;
  /** A crew id or `UNASSIGNED_VALUE`. */
  crewId: string;
}

export interface CrewOptionInterface {
  value: string;
  label: string;
  disabled?: boolean;
}
