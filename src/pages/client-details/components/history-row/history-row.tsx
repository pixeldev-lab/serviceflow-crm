import { Typography } from 'antd';
import { Link } from 'react-router';

import styles from './styles.module.css';
import type { HistoryRowPropsInterface } from './types';

/** One linked row in the job history and invoices lists. */
export const HistoryRow = (props: HistoryRowPropsInterface) => {
  const { to, state, title, secondary, status, amount } = props;

  return (
    <li>
      <Link to={to} state={state} className={styles.row}>
        <div className={styles.main}>
          <Typography.Text strong ellipsis>
            {title}
          </Typography.Text>
          <Typography.Text type="secondary" className={styles.secondary} ellipsis>
            {secondary}
          </Typography.Text>
        </div>
        <div className={styles.side}>
          {status}
          <span className={styles.amount}>{amount}</span>
        </div>
      </Link>
    </li>
  );
};
