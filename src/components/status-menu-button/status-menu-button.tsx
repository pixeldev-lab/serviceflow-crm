import { Dropdown } from 'antd';
import type { MouseEvent } from 'react';

import { useMenuAutoFocus } from '@/hooks';

import styles from './styles.module.css';
import type { StatusMenuButtonPropsInterface } from './types';

/** A status tag that opens a menu of status changes; used by the status controls. */
export const StatusMenuButton = (props: StatusMenuButtonPropsInterface) => {
  const { id, label, items, onMenuClick, isBusy = false, children } = props;
  const { autoFocus, onTriggerClick, onMenuKeyDown } = useMenuAutoFocus();

  const handleTriggerClick = (event: MouseEvent) => {
    // A row or card around the control must not open its record.
    event.stopPropagation();
  };

  return (
    // Opened from the keyboard, focus moves into the menu, so arrow keys reach it.
    <Dropdown
      menu={{ items, onClick: onMenuClick, onKeyDown: onMenuKeyDown }}
      trigger={['click']}
      autoFocus={autoFocus}
    >
      <button
        type="button"
        id={id}
        className={styles.trigger}
        onClickCapture={onTriggerClick}
        onClick={handleTriggerClick}
        aria-label={`Status: ${label}. Change status`}
        aria-busy={isBusy || undefined}
      >
        {children}
      </button>
    </Dropdown>
  );
};
