import { pluralize } from '@/helpers';

import { formatDayLabel, formatDayNumber, formatWeekday } from '../../helpers';
import styles from './styles.module.css';
import type { ScheduleDayStripPropsInterface } from './types';

/** Mobile: the seven days of the week with job counts; picks the agenda day. */
export const ScheduleDayStrip = (props: ScheduleDayStripPropsInterface) => {
  const { dates, selectedDate, today, counts, onSelect } = props;

  return (
    <div className={styles.root} role="group" aria-label="Day">
      {dates.map((date) => {
        const count = counts[date] ?? 0;
        const isSelected = date === selectedDate;
        const isToday = date === today;

        return (
          <button
            key={date}
            type="button"
            className={`${styles.day} ${isSelected ? styles.selected : ''} ${isToday ? styles.today : ''}`}
            aria-pressed={isSelected}
            aria-current={isToday ? 'date' : undefined}
            aria-label={`${formatDayLabel(date)}${isToday ? ', today' : ''}, ${pluralize(count, 'job')}`}
            onClick={() => onSelect(date)}
          >
            <span className={styles.weekday}>{formatWeekday(date)}</span>
            <span className={styles.number}>{formatDayNumber(date)}</span>
            <span className={styles.count}>{count > 0 ? count : '–'}</span>
          </button>
        );
      })}
    </div>
  );
};
