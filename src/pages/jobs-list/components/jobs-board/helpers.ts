import type { Announcements } from '@dnd-kit/core';
import { JOB_STATUS_TRANSITIONS } from '@shared/constants';
import { getJobStatusChangeError } from '@shared/helpers';
import type { JobListItemInterface, JobStatusType } from '@shared/types';

import { JOB_STATUS_LABELS } from '@/constants';

import { DIALOG_CLOSE_MS } from './constants';
import type { BoardColumnDataInterface, DraggedJobDataInterface, DropActionType } from './types';

/** dnd-kit keeps `data` untyped; these read what the board put there. */
export const getDraggedJob = (data: unknown): JobListItemInterface | null =>
  (data as DraggedJobDataInterface | undefined)?.job ?? null;

export const getColumnStatus = (data: unknown): JobStatusType | null =>
  (data as BoardColumnDataInterface | undefined)?.status ?? null;

export const getCardLinkId = (jobId: string): string => `board-job-${jobId}`;

/** Focuses on the next task, after a closing dialog or menu has let the focus go. */
export const focusElement = (id: string) => {
  setTimeout(() => {
    document.getElementById(id)?.focus();
  });
};

/** The same after a closing confirm is gone, unless the user has focused something else. */
export const focusElementIfLost = (id: string) => {
  setTimeout(() => {
    if (document.activeElement === document.body) {
      document.getElementById(id)?.focus();
    }
  }, DIALOG_CLOSE_MS);
};

export const canDrag = (job: JobListItemInterface): boolean =>
  JOB_STATUS_TRANSITIONS[job.status].length > 0;

export const getDropAction = (job: JobListItemInterface, target: JobStatusType): DropActionType => {
  if (job.status === target) {
    return 'none';
  }

  const changeError = getJobStatusChangeError(job.status, target, Boolean(job.crewId));

  if (changeError === 'not_allowed') {
    return 'blocked';
  }

  if (changeError === 'needs_crew') {
    return 'choose_crew';
  }

  return JOB_STATUS_TRANSITIONS[target].length === 0 ? 'confirm' : 'change';
};

/** "New jobs can only move to Scheduled or Cancelled." */
export const getBlockedMessage = (status: JobStatusType): string => {
  const targets = JOB_STATUS_TRANSITIONS[status].map((target) => JOB_STATUS_LABELS[target]);
  const list = [targets.slice(0, -1).join(', '), targets.at(-1)].filter(Boolean).join(' or ');

  return `${JOB_STATUS_LABELS[status]} jobs can only move to ${list}.`;
};

/** Screen-reader messages for pointer drags (dnd-kit's defaults read out internal ids). */
export const DRAG_ANNOUNCEMENTS: Announcements = {
  onDragStart: ({ active }) => `Picked up job #${getDraggedJob(active.data.current)?.number}.`,
  onDragOver: ({ over }) => {
    const status = getColumnStatus(over?.data.current);

    return status ? `Over ${JOB_STATUS_LABELS[status]}.` : 'Not over a column.';
  },
  onDragEnd: ({ active, over }) => {
    const number = getDraggedJob(active.data.current)?.number;
    const status = getColumnStatus(over?.data.current);

    return status
      ? `Job #${number} dropped on ${JOB_STATUS_LABELS[status]}.`
      : `Job #${number} was not moved.`;
  },
  onDragCancel: ({ active }) =>
    `Moving job #${getDraggedJob(active.data.current)?.number} was cancelled.`,
};
