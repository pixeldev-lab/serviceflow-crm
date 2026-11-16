import { Typography } from 'antd';

import styles from './styles.module.css';
import type { FilterFieldPropsInterface } from './types';

export const FilterField = (props: FilterFieldPropsInterface) => {
  const { label, children } = props;

  return (
    <div className={styles.field} role="group" aria-label={label}>
      <Typography.Text strong className={styles.label}>
        {label}
      </Typography.Text>
      {children}
    </div>
  );
};
