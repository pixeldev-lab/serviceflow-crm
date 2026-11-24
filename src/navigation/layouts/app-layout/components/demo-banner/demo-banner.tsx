import { ExperimentOutlined } from '@ant-design/icons';
import { Button } from 'antd';

import styles from './styles.module.css';
import type { DemoBannerPropsInterface } from './types';

export const DemoBanner = (props: DemoBannerPropsInterface) => {
  const { isInline = false, onReset } = props;

  return (
    <div className={isInline ? styles.inline : styles.banner}>
      <ExperimentOutlined aria-hidden="true" />
      <span className={styles.text} role="status">
        <strong>Demo mode</strong>
        <span className={styles.details}> — your changes are private</span>
      </span>
      <span className={styles.separator} aria-hidden="true">
        ·
      </span>
      <Button type="link" size="small" className={styles.action} onClick={onReset}>
        Reset data
      </Button>
    </div>
  );
};
