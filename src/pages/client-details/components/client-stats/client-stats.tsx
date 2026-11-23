import { Card, Typography } from 'antd';

import { formatMoney } from '@/helpers';

import { getVisitStat } from './helpers';
import styles from './styles.module.css';
import type { ClientStatsPropsInterface } from './types';

export const ClientStats = (props: ClientStatsPropsInterface) => {
  const { stats } = props;
  const visit = getVisitStat(stats);

  return (
    <div className={styles.grid}>
      <Card className={styles.stat}>
        <Typography.Text type="secondary">Lifetime value</Typography.Text>
        <span className={styles.value}>{formatMoney(stats.lifetimeValueCents)}</span>
        <Typography.Text type="secondary" className={styles.hint}>
          Paid invoices
        </Typography.Text>
      </Card>
      <Card className={styles.stat}>
        <Typography.Text type="secondary">Outstanding</Typography.Text>
        <span className={styles.value}>{formatMoney(stats.outstandingCents)}</span>
        {stats.overdueCents > 0 ? (
          <Typography.Text type="danger" className={styles.hint}>
            {formatMoney(stats.overdueCents)} overdue
          </Typography.Text>
        ) : (
          <Typography.Text type="secondary" className={styles.hint}>
            Nothing overdue
          </Typography.Text>
        )}
      </Card>
      <Card className={styles.stat}>
        <Typography.Text type="secondary">Jobs</Typography.Text>
        <span className={styles.value}>{stats.jobsCount}</span>
        <Typography.Text type="secondary" className={styles.hint}>
          {stats.completedJobsCount} completed
        </Typography.Text>
      </Card>
      <Card className={styles.stat}>
        <Typography.Text type="secondary">{visit.label}</Typography.Text>
        <span className={styles.value}>{visit.value}</span>
        <Typography.Text type="secondary" className={styles.hint}>
          {visit.hint}
        </Typography.Text>
      </Card>
    </div>
  );
};
