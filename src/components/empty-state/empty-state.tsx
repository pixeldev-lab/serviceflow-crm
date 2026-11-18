import { Empty, Typography } from 'antd';

import { Illustration } from '../illustration';
import styles from './styles.module.css';
import type { EmptyStatePropsInterface } from './types';

export const EmptyState = (props: EmptyStatePropsInterface) => {
  const { title, description, action, illustration, isCompact = false } = props;

  return (
    <div className={isCompact ? styles.compact : styles.root}>
      <Empty
        image={<Illustration name={illustration} size={isCompact ? 'compact' : 'large'} />}
        classNames={{ image: styles.image }}
        description={
          <span className={styles.text}>
            <Typography.Text strong className={styles.title}>
              {title}
            </Typography.Text>
            {description && <Typography.Text type="secondary">{description}</Typography.Text>}
          </span>
        }
      >
        {action}
      </Empty>
    </div>
  );
};
