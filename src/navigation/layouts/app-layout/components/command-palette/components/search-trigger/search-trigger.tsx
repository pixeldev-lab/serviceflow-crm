import { SearchOutlined } from '@ant-design/icons';
import { Button, Tooltip } from 'antd';

import { PALETTE_ARIA_KEYSHORTCUTS } from '../../constants';
import styles from './styles.module.css';
import type { SearchTriggerPropsInterface } from './types';

/** Header button that opens the command palette: a field-like button, an icon on phones. */
export const SearchTrigger = (props: SearchTriggerPropsInterface) => {
  const { isCompact, shortcutLabel, isOpen, onClick, onPreload, buttonRef } = props;

  if (isCompact) {
    return (
      <Tooltip title="Search">
        <Button
          ref={buttonRef}
          type="text"
          icon={<SearchOutlined />}
          aria-label="Search"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={onClick}
          onPointerEnter={onPreload}
          onFocus={onPreload}
        />
      </Tooltip>
    );
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      className={styles.trigger}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-keyshortcuts={PALETTE_ARIA_KEYSHORTCUTS}
      onClick={onClick}
      onPointerEnter={onPreload}
      onFocus={onPreload}
    >
      <SearchOutlined className={styles.icon} aria-hidden="true" />
      <span className={styles.label}>
        <span className={styles.fullLabel}>Search clients, jobs, invoices…</span>
        <span className={styles.shortLabel}>Search…</span>
      </span>
      <kbd className={styles.shortcut} aria-hidden="true">
        {shortcutLabel}
      </kbd>
    </button>
  );
};
