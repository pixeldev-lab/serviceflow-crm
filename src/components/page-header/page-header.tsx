import { Typography } from 'antd';

import styles from './styles.module.css';
import type { PageHeaderPropsInterface } from './types';

export const PageHeader = (props: PageHeaderPropsInterface) => {
  const { title, description, extra, eyebrow } = props;

  return (
    <header className={styles.header}>
      <div className={styles.text}>
        {eyebrow && <div className={styles.eyebrow}>{eyebrow}</div>}
        <Typography.Title level={1} className={styles.title}>
          {title}
        </Typography.Title>
        {description && (
          <Typography.Text type="secondary" className={styles.description}>
            {description}
          </Typography.Text>
        )}
      </div>
      {extra && <div className={styles.extra}>{extra}</div>}
    </header>
  );
};
