import { ArrowUpOutlined } from '@ant-design/icons';
import { Typography } from 'antd';

import { CrewTag } from '@/components';
import { formatDate, formatMoney } from '@/helpers';

import styles from './styles.module.css';
import type { BoardCardContentPropsInterface } from './types';

/** What a board card shows; shared by the card and the copy that follows the pointer. */
export const BoardCardContent = (props: BoardCardContentPropsInterface) => {
  const { job, title, status } = props;

  return (
    <div className={styles.content}>
      <div className={styles.top}>
        <Typography.Text type="secondary" className={styles.number}>
          #{job.number}
          {job.priority === 'high' && (
            <ArrowUpOutlined className={styles.priority} aria-label="High priority" />
          )}
        </Typography.Text>
        <span className={styles.status}>{status}</span>
      </div>
      <div className={styles.title}>{title}</div>
      <Typography.Text type="secondary" className={styles.line} ellipsis>
        {job.clientName} · {job.propertyCity}
      </Typography.Text>
      <span className={styles.line}>
        {formatDate(job.scheduledDate)}, {job.startTime}
      </span>
      <div className={styles.bottom}>
        <CrewTag name={job.crewName} color={job.crewColor} />
        <span className={styles.amount}>{formatMoney(job.totalCents)}</span>
      </div>
    </div>
  );
};
