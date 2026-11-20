import { ExperimentOutlined } from '@ant-design/icons';
import { Button } from 'antd';

import { useGettingStarted } from '@/hooks';

import { GETTING_STARTED_HEADING_ID } from '../../constants';
import { focusElementById } from '../../helpers';

import styles from './styles.module.css';
import type { DemoBannerPropsInterface } from './types';

export const DemoBanner = (props: DemoBannerPropsInterface) => {
  const { onReset } = props;
  const { setPanel } = useGettingStarted();

  // Also brings the checklist back after "Hide checklist".
  const handleGettingStarted = () => {
    setPanel('open');
    focusElementById(GETTING_STARTED_HEADING_ID);
  };

  return (
    <div className={styles.banner} role="status">
      <ExperimentOutlined aria-hidden="true" />
      <span className={styles.text}>
        <strong>Demo mode</strong>
        <span className={styles.details}> — your changes are private</span>
      </span>
      <span className={styles.separator} aria-hidden="true">
        ·
      </span>
      <Button type="link" size="small" className={styles.action} onClick={handleGettingStarted}>
        Getting started
      </Button>
      <span className={styles.separator} aria-hidden="true">
        ·
      </span>
      <Button type="link" size="small" className={styles.action} onClick={onReset}>
        Reset data
      </Button>
    </div>
  );
};
