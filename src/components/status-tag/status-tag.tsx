import { DownOutlined } from '@ant-design/icons';
import { Tag } from 'antd';

import styles from './styles.module.css';
import type { StatusTagPropsInterface } from './types';

/** The look of every status tag; use the tag of the resource (`JobStatusTag`, `InvoiceStatusTag`). */
export const StatusTag = (props: StatusTagPropsInterface) => {
  const { color, label, hasMenu = false } = props;

  return (
    <Tag color={color} variant="filled" className={styles.tag}>
      {label}
      {hasMenu && <DownOutlined className={styles.caret} aria-hidden="true" />}
    </Tag>
  );
};
