import type { CollisionDetection } from '@dnd-kit/core';
import type { JobListItemInterface, ScheduleInterface } from '@shared/types';

import type { JobHandlerType, MoveJobHandlerType } from '../../types';

export interface ScheduleGridPropsInterface {
  schedule: ScheduleInterface;
  today: string;
  isFetching: boolean;
  onMove: MoveJobHandlerType;
  onMoveRequest: JobHandlerType;
}

/** One grid row: a crew, or the "Unassigned" row (`crewId` null). */
export interface ScheduleRowInterface {
  key: string;
  crewId: string | null;
  name: string | null;
  color: string | null;
  jobs: JobListItemInterface[];
}

/** `data` of a draggable card. */
export interface DraggedJobDataInterface {
  job: JobListItemInterface;
}

/** `data` of a droppable cell. */
export interface ScheduleCellDataInterface {
  crewId: string | null;
  date: string;
  label: string;
}

export type PointerCoordinatesType = Parameters<CollisionDetection>[0]['pointerCoordinates'];
