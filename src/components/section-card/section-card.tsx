import { Typography } from 'antd';

import styles from './styles.module.css';
import type { SectionCardPropsInterface } from './types';

/** A titled panel (dashboard widgets, team crews); the section is labelled by its heading. */
export const SectionCard = (props: SectionCardPropsInterface) => {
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
