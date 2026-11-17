import { Card, Timeline, Typography } from 'antd';

import { JOB_STATUS_LABELS } from '@/constants';
import { formatDateTime } from '@/helpers';

import { TIMELINE_COLORS } from './constants';
import styles from './styles.module.css';
import type { JobTimelineCardPropsInterface } from './types';

/** Status history, newest first. */
export const JobTimelineCard = (props: JobTimelineCardPropsInterface) => {
  const { history } = props;
  const items = [...history].reverse().map((entry, index) => ({
    key: `${entry.status}-${entry.at}-${index}`,
    color: TIMELINE_COLORS[entry.status],
    content: (
      <div className={styles.entry}>
        <Typography.Text strong={index === 0}>{JOB_STATUS_LABELS[entry.status]}</Typography.Text>
        <Typography.Text type="secondary" className={styles.time}>
          {formatDateTime(entry.at)}
        </Typography.Text>
      </div>
    ),
  }));

  return (
    <Card title="Status history">
      <Timeline items={items} className={styles.timeline} />
    </Card>
  );
};
