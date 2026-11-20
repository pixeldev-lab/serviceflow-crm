import { formatShortDay, getTimeRange, pluralize } from '@/helpers';

import { MAX_LISTED_CONFLICTS } from './constants';
import styles from './styles.module.css';
import type { ScheduleOverlapInterface } from './types';

export const getScheduleOverlapTitle = (overlap: ScheduleOverlapInterface): string =>
  `${overlap.crewName ?? 'This crew'} is already booked`;

/** The new slot, the jobs it overlaps (by start time) and the question. */
export const getScheduleOverlapContent = (overlap: ScheduleOverlapInterface) => {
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
