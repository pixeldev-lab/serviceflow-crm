import { CREW_DAY_CAPACITY_MINUTES } from '@shared/constants';
import { Link } from 'react-router';

import { pluralize } from '@/helpers';

import {
  buildCompletedJobsPath,
  buildOpenJobsPath,
  formatHours,
  formatWeekday,
  getBarHeight,
  getDayLabel,
  getUtilization,
} from './helpers';
import styles from './styles.module.css';
import type { CrewWorkloadPropsInterface } from './types';

/** Booked hours this week (per day and in total) and links to the crew's jobs. */
export const CrewWorkload = (props: CrewWorkloadPropsInterface) => {
  const { workload, today, completedSince } = props;
  const hasOvertime = workload.days.some((day) => day.minutes > day.capacityMinutes);
  const utilization = getUtilization(workload.bookedMinutes, workload.capacityMinutes);

  return (
    <div className={styles.root}>
      <div className={styles.summary}>
        <span className={styles.label}>This week</span>
        <span className={styles.total}>
          <strong>{formatHours(workload.bookedMinutes)}</strong>
          {` of ${formatHours(workload.capacityMinutes)} · ${utilization}%`}
        </span>
      </div>
      <ol className={styles.days} aria-label="Booked hours by day">
        {workload.days.map((day) => {
          const isOver = day.minutes > day.capacityMinutes;

          return (
            <li
              key={day.date}
              className={styles.day}
              data-today={day.date === today || undefined}
              data-off={day.capacityMinutes === 0 || undefined}
            >
              <span className={styles.track} aria-hidden="true">
                {day.minutes > 0 && (
                  <span
                    className={styles.fill}
                    data-over={isOver || undefined}
                    // Data-driven height: booked time of a working day.
                    style={{ height: `${getBarHeight(day.minutes)}%` }}
                  />
                )}
              </span>
              <span className={styles.hours} aria-hidden="true">
                {day.minutes > 0 ? formatHours(day.minutes) : '–'}
              </span>
              <span className={styles.weekday} aria-hidden="true">
                {formatWeekday(day.date)}
              </span>
              <span className="visually-hidden">{getDayLabel(day, today)}</span>
            </li>
          );
        })}
      </ol>
      {hasOvertime && (
        // The bars say the same to screen readers ("over capacity").
        <p className={styles.legend} aria-hidden="true">
          <span className={styles.legendMark} />
          Over {formatHours(CREW_DAY_CAPACITY_MINUTES)} a day or on a weekend
        </p>
      )}
      <div className={styles.stats}>
        <Link to={buildOpenJobsPath(workload.crewId)} className={styles.stat}>
          <span className={styles.statValue}>{workload.openJobCount}</span>
          <span className={styles.statLabel}>Open jobs</span>
          <span className="visually-hidden">
            {`: ${pluralize(workload.openJobCount, 'job')}, open the list`}
          </span>
        </Link>
        <Link
          to={buildCompletedJobsPath(workload.crewId, completedSince, today)}
          className={styles.stat}
        >
          <span className={styles.statValue}>{workload.completedJobCount}</span>
          <span className={styles.statLabel}>Completed · 30 days</span>
          <span className="visually-hidden">
            {`: ${pluralize(workload.completedJobCount, 'job')}, open the list`}
          </span>
        </Link>
      </div>
    </div>
  );
};
