import { JobStatusTag } from '../job-status-tag';
import styles from './styles.module.css';
import type { JobStatusOptionPropsInterface } from './types';

/** A status menu item: the coloured tag, read as "Mark as <status>", with an optional hint. */
export const JobStatusOption = (props: JobStatusOptionPropsInterface) => {
  const { status, hint } = props;

  return (
    <span className={styles.option}>
      <span className="visually-hidden">Mark as </span>
      <JobStatusTag status={status} />
      {hint && <span className={styles.hint}>— {hint}</span>}
    </span>
  );
};
