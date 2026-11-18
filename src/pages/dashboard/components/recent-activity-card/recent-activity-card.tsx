import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { EmptyState } from '@/components';
import { formatDateTime } from '@/helpers';
import { useOriginState } from '@/hooks';

import { DashboardCard } from '../dashboard-card';
import { ACTIVITY_APPEARANCE, NOW_REFRESH_MS } from './constants';
import { formatRelativeTime, getActivityPath } from './helpers';
import styles from './styles.module.css';
import type { RecentActivityCardPropsInterface } from './types';

/** Latest events; each opens the job, invoice or client it is about. */
export const RecentActivityCard = (props: RecentActivityCardPropsInterface) => {
  const { activities } = props;
  const originState = useOriginState('Dashboard');
  // Relative times ("5 minutes ago") move on while the page stays open.
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), NOW_REFRESH_MS);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <DashboardCard id="recent-activity" title="Recent activity" className={styles.card}>
      {activities.length === 0 ? (
        <EmptyState
          isCompact
          title="No activity yet"
          description="New jobs, status changes and payments appear here."
        />
      ) : (
        <ol className={styles.list}>
          {activities.map((activity) => {
            const appearance = ACTIVITY_APPEARANCE[activity.type];

            return (
              <li key={activity.id} className={styles.item}>
                <span className={styles.icon} data-tone={appearance.tone} aria-hidden="true">
                  {appearance.icon}
                </span>
                <div className={styles.text}>
                  <Link
                    to={getActivityPath(activity)}
                    state={originState}
                    className={styles.message}
                  >
                    {activity.message}
                  </Link>
                  <time
                    dateTime={activity.createdAt}
                    title={`${formatDateTime(activity.createdAt)} UTC`}
                    className={styles.time}
                  >
                    {formatRelativeTime(activity.createdAt, now)}
                  </time>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </DashboardCard>
  );
};
