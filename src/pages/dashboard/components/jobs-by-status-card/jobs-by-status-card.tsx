import { Link } from 'react-router';

import { JOB_STATUS_LABELS } from '@/constants';
import { pluralize } from '@/helpers';

import { formatMonthLong, getShare } from '../../helpers';
import { DashboardCard } from '../dashboard-card';
import { buildMonthJobsPath } from './helpers';
import styles from './styles.module.css';
import type { JobsByStatusCardPropsInterface } from './types';

/** Jobs scheduled this month by status; each row opens the filtered jobs list. */
export const JobsByStatusCard = (props: JobsByStatusCardPropsInterface) => {
  const { statuses, today } = props;
  const total = statuses.reduce((sum, item) => sum + item.count, 0);
  const max = Math.max(...statuses.map((item) => item.count), 0);

  return (
    <DashboardCard
      id="jobs-by-status"
      title="Jobs this month"
      description={`${pluralize(total, 'job')} · ${formatMonthLong(today.slice(0, 7))}`}
    >
      <ul className={styles.list}>
        {statuses.map((item) => (
          <li key={item.status}>
            <Link to={buildMonthJobsPath(item.status, today)} className={styles.row}>
              <span className={styles.label}>{JOB_STATUS_LABELS[item.status]}</span>
              <span className={styles.track} aria-hidden="true">
                {item.count > 0 && (
                  <span
                    className={styles.fill}
                    data-status={item.status}
                    // Data-driven width: the share of the largest status.
                    style={{ width: `${getShare(item.count, max)}%` }}
                  />
                )}
              </span>
              <span className={styles.count}>{item.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </DashboardCard>
  );
};
