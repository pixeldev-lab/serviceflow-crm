import type { CrewInterface, JobListItemInterface } from '@shared/types';
import type { Dayjs } from 'dayjs';

import type { MoveJobHandlerType } from '../../types';

export interface MoveJobModalPropsInterface {
  job: JobListItemInterface;
  crews: CrewInterface[];
  onMove: MoveJobHandlerType;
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
