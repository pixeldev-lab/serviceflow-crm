import styles from './styles.module.css';
import type { StatusOptionPropsInterface } from './types';

/** A status menu item: the coloured tag, read as "Mark as <status>", with an optional hint. */
export const StatusOption = (props: StatusOptionPropsInterface) => {
  const { children, hint } = props;

  return (
    <span className={styles.option}>
      <span className="visually-hidden">Mark as </span>
      {children}
      {hint && <span className={styles.hint}>— {hint}</span>}
    </span>
  );
};
