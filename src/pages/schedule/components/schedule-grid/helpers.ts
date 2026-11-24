import type { Announcements } from '@dnd-kit/core';
import type { JobListItemInterface, ScheduleInterface } from '@shared/types';

import {
  DEFAULT_SLOT_START,
  LATEST_SLOT_START,
  SLOT_STEP_MINUTES,
  UNASSIGNED_CELL_KEY,
} from './constants';
import type {
  DraggedJobDataInterface,
  PointerCoordinatesType,
  ScheduleCellDataInterface,
  ScheduleRowInterface,
} from './types';

const toMinutes = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);

  return hours * 60 + minutes;
};

const toTime = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export const getScheduleRows = (schedule: ScheduleInterface): ScheduleRowInterface[] => [
  ...schedule.crews.map((crew) => ({
    key: crew.id,
    crewId: crew.id,
    name: crew.name,
    color: crew.color,
    jobs: crew.jobs,
  })),
  {
    key: UNASSIGNED_CELL_KEY,
    crewId: null,
    name: null,
    color: null,
    jobs: schedule.unassignedJobs,
  },
];

/** Start of a new job in a cell: right after its last job, rounded up to 15 minutes. */
export const getSlotStartTime = (jobs: JobListItemInterface[]): string => {
  if (jobs.length === 0) {
    return DEFAULT_SLOT_START;
  }

  const lastEnd = Math.max(...jobs.map((job) => toMinutes(job.startTime) + job.durationMinutes));
  const rounded = Math.ceil(lastEnd / SLOT_STEP_MINUTES) * SLOT_STEP_MINUTES;

  return toTime(Math.min(rounded, toMinutes(LATEST_SLOT_START)));
};

export const getCellId = (crewId: string | null, date: string): string =>
  `${crewId ?? UNASSIGNED_CELL_KEY}:${date}`;

/**
 * Cells scrolled out of the frame, or under its sticky headers, keep their place on the page;
 * the pointer must be over the visible cells to drop on one.
 */
export const isOverVisibleCells = (
  frame: HTMLElement | null,
  point: PointerCoordinatesType,
): boolean => {
  const corner = frame?.querySelector('th');

  if (!frame || !corner || !point) {
    return false;
  }

  const frameRect = frame.getBoundingClientRect();
  const cornerRect = corner.getBoundingClientRect();

  return (
    point.x >= cornerRect.right &&
    point.y >= cornerRect.bottom &&
    point.x <= frameRect.right &&
    point.y <= frameRect.bottom
  );
};

/** dnd-kit keeps `data` untyped; these read what the grid put there. */
export const getDraggedJob = (data: unknown): JobListItemInterface | null =>
  (data as DraggedJobDataInterface | undefined)?.job ?? null;

export const getCellData = (data: unknown): ScheduleCellDataInterface | null =>
  (data as ScheduleCellDataInterface | undefined) ?? null;

/** Screen-reader messages for pointer drags (dnd-kit's defaults read out internal ids). */
export const DRAG_ANNOUNCEMENTS: Announcements = {
  onDragStart: ({ active }) => `Picked up job #${getDraggedJob(active.data.current)?.number}.`,
  onDragOver: ({ over }) => {
    const cell = getCellData(over?.data.current);

    return cell ? `Over ${cell.label}.` : 'Not over a cell.';
  },
  onDragEnd: ({ active, over }) => {
    const number = getDraggedJob(active.data.current)?.number;
    const cell = getCellData(over?.data.current);

    return cell ? `Job #${number} dropped on ${cell.label}.` : `Job #${number} was not moved.`;
  },
  onDragCancel: ({ active }) =>
    `Moving job #${getDraggedJob(active.data.current)?.number} was cancelled.`,
};
