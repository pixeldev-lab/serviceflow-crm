import { ArrowLeftOutlined } from '@ant-design/icons';
import { Link } from 'react-router';

import styles from './styles.module.css';
import type { BackLinkPropsInterface } from './types';

/** Page header eyebrow: "← Schedule", "← Jobs", "← Aaron Brennan" … from `useBackLink`. */
export const BackLink = (props: BackLinkPropsInterface) => {
  const { link } = props;

  return (
    <Link to={link.path} state={link.state} className={styles.back}>
      <ArrowLeftOutlined aria-hidden="true" />
      <span className={styles.label}>{link.label}</span>
    </Link>
  );
};
