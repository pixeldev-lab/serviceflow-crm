import { PlusOutlined } from '@ant-design/icons';
import { getWeekDates } from '@shared/helpers';
import { Typography } from 'antd';
import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router';

import { CrewTag } from '@/components';
import { pluralize } from '@/helpers';
import { useOriginState } from '@/hooks';

import { buildNewJobPath, formatDayLabel, formatDayNumber, formatWeekday } from '../../helpers';
import { ScheduleJobCard } from './components';
import { getScheduleRows, getSlotStartTime } from './helpers';
import styles from './styles.module.css';
import type { ScheduleGridPropsInterface } from './types';

/** Week grid: a row per crew (plus Unassigned), a column per day; empty space adds a job. */
export const ScheduleGrid = (props: ScheduleGridPropsInterface) => {
  const { schedule, today, isFetching } = props;
  const navigate = useNavigate();
  const originState = useOriginState('Schedule');
  const dates = getWeekDates(schedule.weekStart);
  const rows = getScheduleRows(schedule);

  return (
    <div
      className={`${styles.scroller} ${isFetching ? styles.fetching : ''}`}
      aria-busy={isFetching}
    >
      <table className={styles.table} aria-label="Jobs by crew and day">
        <colgroup>
          <col className={styles.crewColumn} />
          {dates.map((date) => (
            <col key={date} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className={`${styles.corner} ${styles.rowHeader}`}>
              Crew
            </th>
            {dates.map((date) => {
              const isToday = date === today;

              return (
                <th
                  key={date}
                  scope="col"
                  className={`${styles.dayHeader} ${isToday ? styles.today : ''}`}
                  aria-label={`${formatDayLabel(date)}${isToday ? ', today' : ''}`}
                >
                  <span className={styles.weekday}>{formatWeekday(date)}</span>
                  <span className={styles.dayNumber}>{formatDayNumber(date)}</span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <th scope="row" className={styles.rowHeader}>
                <div className={styles.crew}>
                  <CrewTag name={row.name} color={row.color} />
                  <Typography.Text type="secondary" className={styles.rowCount}>
                    {pluralize(row.jobs.length, 'job')}
                  </Typography.Text>
                </div>
              </th>
              {dates.map((date) => {
                const jobs = row.jobs.filter((job) => job.scheduledDate === date);
                const newJobPath = buildNewJobPath({
                  date,
                  crewId: row.crewId,
                  time: getSlotStartTime(jobs),
                });
                // Cards and the add button handle their own clicks; the rest of the cell adds a job.
                const handleCellClick = (event: MouseEvent<HTMLTableCellElement>) => {
                  if (!(event.target as HTMLElement).closest('a, button')) {
                    void navigate(newJobPath, { state: originState });
                  }
                };

                return (
                  <td
                    key={date}
                    className={`${styles.cell} ${date === today ? styles.todayCell : ''}`}
                    onClick={handleCellClick}
                  >
                    {jobs.length > 0 && (
                      <ul className={styles.jobs}>
                        {jobs.map((job) => (
                          <li key={job.id}>
                            <ScheduleJobCard job={job} />
                          </li>
                        ))}
                      </ul>
                    )}
                    <button
                      type="button"
                      className={styles.add}
                      aria-label={`Add job: ${row.name ?? 'Unassigned'}, ${formatDayLabel(date)}`}
                      onClick={() => void navigate(newJobPath, { state: originState })}
                    >
                      <PlusOutlined aria-hidden="true" />
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
