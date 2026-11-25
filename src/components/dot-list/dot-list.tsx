import { Children } from 'react';

import styles from './styles.module.css';
import type { DotListPropsInterface } from './types';

/** Short facts of a page header in one line, "A · B · C". A line never starts with a dot. */
export const DotList = (props: DotListPropsInterface) => {
  const { children, isStackedOnPhones = false } = props;

  return (
    <span className={isStackedOnPhones ? `${styles.list} ${styles.stacked}` : styles.list}>
      {Children.toArray(children).map((child, index) => (
        <span key={index} className={styles.item}>
          {child}
        </span>
      ))}
    </span>
  );
};
