import { ExperimentOutlined } from '@ant-design/icons';
import { Button } from 'antd';

import { focusElementById } from '@/helpers';
import { useGettingStarted } from '@/hooks';

import { GETTING_STARTED_HEADING_ID } from '../../constants';

import styles from './styles.module.css';
import type { DemoBannerPropsInterface } from './types';

export const DemoBanner = (props: DemoBannerPropsInterface) => {
  const { isInline = false, onReset } = props;
  const { panel, setPanel } = useGettingStarted();

  // The header has its own button next to the inline notice until the checklist is hidden.
  const hasGettingStarted = !isInline || panel === 'dismissed';

  // Also brings the checklist back after "Hide checklist".
  const handleGettingStarted = () => {
    setPanel('open');
    focusElementById(GETTING_STARTED_HEADING_ID);
  };

  return (
    <div className={isInline ? styles.inline : styles.banner}>
      <ExperimentOutlined aria-hidden="true" />
      <span className={styles.text} role="status">
        <strong>Demo mode</strong>
        <span className={styles.details}> — your changes are private</span>
      </span>
      {hasGettingStarted && (
        <>
          <span className={styles.separator} aria-hidden="true">
            ·
          </span>
          <Button type="link" size="small" className={styles.action} onClick={handleGettingStarted}>
            Getting started
          </Button>
        </>
      )}
      <span className={styles.separator} aria-hidden="true">
        ·
      </span>
      <Button type="link" size="small" className={styles.action} onClick={onReset}>
        Reset data
      </Button>
    </div>
  );
};
