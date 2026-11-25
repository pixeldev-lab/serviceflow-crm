import { LeftOutlined, LoadingOutlined, RightOutlined } from '@ant-design/icons';
import { Button, Typography } from 'antd';

import { formatWeekRange } from '../../helpers';
import styles from './styles.module.css';
import type { ScheduleToolbarPropsInterface } from './types';

/** Week navigation: previous / next week, the week range and a jump back to today. */
export const ScheduleToolbar = (props: ScheduleToolbarPropsInterface) => {
  const { weekStart, weekEnd, summary, isTodayShown, isFetching, onPrevious, onNext, onToday } =
    props;

  return (
    <div className={styles.root}>
      <div className={styles.navigation}>
        <Button icon={<LeftOutlined />} aria-label="Previous week" onClick={onPrevious} />
        <Button icon={<RightOutlined />} aria-label="Next week" onClick={onNext} />
        <h2 className={styles.range} aria-live="polite">
          {formatWeekRange(weekStart, weekEnd)}
        </h2>
        {isFetching && <LoadingOutlined className={styles.spinner} aria-label="Loading" />}
      </div>
      <div className={styles.actions}>
        {summary && (
          <Typography.Text type="secondary" className={styles.summary}>
            {summary}
          </Typography.Text>
        )}
        <Button onClick={onToday} disabled={isTodayShown}>
          Today
        </Button>
      </div>
    </div>
  );
};
