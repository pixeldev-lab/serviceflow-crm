import { Typography } from 'antd';

import styles from './styles.module.css';
import type { DashboardCardPropsInterface } from './types';

/** A titled dashboard panel; the section is labelled by its heading. */
export const DashboardCard = (props: DashboardCardPropsInterface) => {
  const { id, title, description, extra, className, children } = props;
  const titleId = `${id}-title`;

  return (
    <section
      className={className ? `${styles.card} ${className}` : styles.card}
      aria-labelledby={titleId}
    >
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {description && (
            <Typography.Text type="secondary" className={styles.description}>
              {description}
            </Typography.Text>
          )}
        </div>
        {extra && <div className={styles.extra}>{extra}</div>}
      </header>
      {children}
    </section>
  );
};
