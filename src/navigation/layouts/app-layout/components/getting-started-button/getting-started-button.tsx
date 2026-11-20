import { CheckCircleOutlined, RocketOutlined } from '@ant-design/icons';
import { Badge, Button } from 'antd';

import { HoverTooltip } from '@/components';
import { useGettingStarted } from '@/hooks';

import {
  GETTING_STARTED_BUTTON_ID,
  GETTING_STARTED_CARD_ID,
  GETTING_STARTED_HEADING_ID,
} from '../../constants';
import { focusElementById } from '../../helpers';
import styles from './styles.module.css';
import type { GettingStartedButtonPropsInterface } from './types';

/** Header toggle of the "Getting started" card with the progress; gone once dismissed. */
export const GettingStartedButton = (props: GettingStartedButtonPropsInterface) => {
  const { isCompact } = props;
  const { panel, setPanel, completedCount, totalCount, isComplete } = useGettingStarted();

  if (panel === 'dismissed') {
    return null;
  }

  const isOpen = panel === 'open';
  const progress = `${completedCount}/${totalCount}`;
  const label = `Getting started, ${completedCount} of ${totalCount} done`;
  const icon = isComplete ? <CheckCircleOutlined /> : <RocketOutlined />;

  const handleClick = () => {
    setPanel(isOpen ? 'collapsed' : 'open');

    if (!isOpen) {
      focusElementById(GETTING_STARTED_HEADING_ID);
    }
  };

  if (isCompact) {
    return (
      <HoverTooltip title={label}>
        <Badge count={progress} size="small" color="var(--sf-color-primary)" offset={[-4, 4]}>
          <Button
            id={GETTING_STARTED_BUTTON_ID}
            type="text"
            icon={icon}
            aria-label={label}
            aria-expanded={isOpen}
            aria-controls={isOpen ? GETTING_STARTED_CARD_ID : undefined}
            onClick={handleClick}
          />
        </Badge>
      </HoverTooltip>
    );
  }

  return (
    <Button
      id={GETTING_STARTED_BUTTON_ID}
      icon={icon}
      aria-label={label}
      aria-expanded={isOpen}
      aria-controls={isOpen ? GETTING_STARTED_CARD_ID : undefined}
      onClick={handleClick}
    >
      Getting started
      <span className={styles.progress} aria-hidden="true">
        {progress}
      </span>
    </Button>
  );
};
