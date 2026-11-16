import { Avatar } from 'antd';

import { DEMO_USER } from './constants';
import styles from './styles.module.css';
import type { UserBadgePropsInterface } from './types';

export const UserBadge = (props: UserBadgePropsInterface) => {
  const { isCompact = false } = props;

  return (
    <div className={styles.badge}>
      <Avatar className={styles.avatar} aria-label={DEMO_USER.name}>
        {DEMO_USER.initials}
      </Avatar>
      {!isCompact && (
        <div className={styles.text}>
          <span className={styles.name}>{DEMO_USER.name}</span>
          <span className={styles.role}>{DEMO_USER.role}</span>
        </div>
      )}
    </div>
  );
};
