import { Typography } from 'antd';

import styles from './styles.module.css';
import type { CrewTagPropsInterface } from './types';

/** Crew name with its schedule colour, or "Unassigned". */
export const CrewTag = (props: CrewTagPropsInterface) => {
  const { name, color } = props;

  if (!name) {
    return (
      <Typography.Text type="secondary" className={styles.tag}>
        <span className={styles.emptyDot} aria-hidden="true" />
        Unassigned
      </Typography.Text>
    );
  }

  return (
    <span className={styles.tag}>
      {/* Crew colours come from data, so this is the one dynamic style. */}
      <span
        className={styles.dot}
        style={{ backgroundColor: color ?? undefined }}
        aria-hidden="true"
      />
      {name}
    </span>
  );
};
