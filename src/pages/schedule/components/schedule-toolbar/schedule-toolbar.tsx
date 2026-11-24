import { LeftOutlined, LoadingOutlined, RightOutlined } from '@ant-design/icons';
import { Button, Typography } from 'antd';

import { formatUnassignedCount, formatWeekRange } from '../../helpers';
import styles from './styles.module.css';
import type { ScheduleToolbarPropsInterface } from './types';

/** Week navigation, the week's totals with a way to its jobs without a crew, and a jump to today. */
export const ScheduleToolbar = (props: ScheduleToolbarPropsInterface) => {
  const {
    weekStart,
    weekEnd,
    summary,
    unassignedCount,
    isTodayShown,
    isFetching,
    onPrevious,
    onNext,
    onToday,
    onShowUnassigned,
  } = props;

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
          <div className={styles.summary}>
            <Typography.Text type="secondary" className={styles.total}>
              {summary}
            </Typography.Text>
            {unassignedCount > 0 && (
              <>
                <span className={styles.separator} aria-hidden="true">
                  ·
                </span>
                <Button
                  type="link"
                  size="small"
                  className={styles.unassigned}
                  aria-label={`${formatUnassignedCount(unassignedCount)}, go to the first job without a crew`}
                  onClick={onShowUnassigned}
                >
                  {formatUnassignedCount(unassignedCount)}
                </Button>
              </>
            )}
          </div>
        )}
        <Button onClick={onToday} disabled={isTodayShown}>
          Today
        </Button>
      </div>
    </div>
  );
};
