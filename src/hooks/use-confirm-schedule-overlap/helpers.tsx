import { formatShortDay, getTimeRange, pluralize } from '@/helpers';

import { MAX_LISTED_CONFLICTS, UNKNOWN_CREW_NAME } from './constants';
import styles from './styles.module.css';
import type {
  BulkScheduleOverlapInterface,
  ScheduleOverlapDialogInterface,
  ScheduleOverlapInterface,
} from './types';

/** "#1157, #1160 and 2 more". */
const getNumbersText = (numbers: number[]): string => {
  const listed = numbers
    .slice(0, MAX_LISTED_CONFLICTS)
    .map((number) => `#${number}`)
    .join(', ');
  const hiddenCount = numbers.length - MAX_LISTED_CONFLICTS;

  return hiddenCount > 0 ? `${listed} and ${hiddenCount} more` : listed;
};

/** The new slot, the jobs it overlaps (by start time) and the question. */
const getScheduleOverlapContent = (overlap: ScheduleOverlapInterface) => {
  const { scheduledDate, startTime, durationMinutes, conflicts } = overlap;
  const listed = conflicts.slice(0, MAX_LISTED_CONFLICTS);
  const hiddenCount = conflicts.length - listed.length;

  return (
    <div className={styles.content}>
      <p>
        {formatShortDay(scheduledDate)},{' '}
        <span className={styles.time}>{getTimeRange(startTime, durationMinutes)}</span> overlaps
        with:
      </p>
      <ul className={styles.list}>
        {listed.map((job) => (
          <li key={job.id}>
            <span className={styles.time}>{getTimeRange(job.startTime, job.durationMinutes)}</span>{' '}
            · Job #{job.number} · {job.clientName}, {job.title}
          </li>
        ))}
        {hiddenCount > 0 && <li>and {pluralize(hiddenCount, 'more job')}</li>}
      </ul>
      <p>Schedule it anyway?</p>
    </div>
  );
};

/** The jobs of the change that overlap (by date and time), with which jobs, and the question. */
const getBulkOverlapContent = (overlap: BulkScheduleOverlapInterface) => {
  const { bulkConflicts } = overlap;
  const listed = bulkConflicts.slice(0, MAX_LISTED_CONFLICTS);
  const hiddenCount = bulkConflicts.length - listed.length;

  return (
    <div className={styles.content}>
      <p>
        {pluralize(bulkConflicts.length, 'selected job')}{' '}
        {bulkConflicts.length === 1 ? 'overlaps' : 'overlap'} with other jobs of this crew:
      </p>
      <ul className={styles.list}>
        {listed.map((job) => (
          <li key={job.id}>
            {formatShortDay(job.scheduledDate)},{' '}
            <span className={styles.time}>{getTimeRange(job.startTime, job.durationMinutes)}</span>{' '}
            · Job&nbsp;#{job.number} overlaps with {getNumbersText(job.overlapsWith)}
          </li>
        ))}
        {hiddenCount > 0 && <li>and {pluralize(hiddenCount, 'more job')}</li>}
      </ul>
      <p>Assign the crew anyway?</p>
    </div>
  );
};

export const getOverlapDialog = (
  overlap: ScheduleOverlapInterface | BulkScheduleOverlapInterface,
): ScheduleOverlapDialogInterface => {
  const crewName = overlap.crewName ?? UNKNOWN_CREW_NAME;

  return 'bulkConflicts' in overlap
    ? {
        title: `${crewName} would be double-booked`,
        content: getBulkOverlapContent(overlap),
        okText: 'Assign anyway',
      }
    : {
        title: `${crewName} is already booked`,
        content: getScheduleOverlapContent(overlap),
        okText: 'Schedule anyway',
      };
};
