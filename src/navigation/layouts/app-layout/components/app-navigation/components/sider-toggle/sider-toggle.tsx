import { HoverTooltip } from '@/components';

import styles from './styles.module.css';
import type { SiderTogglePropsInterface } from './types';

/** Icon button in the sidebar header that collapses or expands the desktop sidebar. */
export const SiderToggle = (props: SiderTogglePropsInterface) => {
  const { isCollapsed, onToggle } = props;
  const label = isCollapsed ? 'Expand sidebar' : 'Collapse sidebar';

  return (
    // Always wrapped, so toggling does not remount the button and it keeps focus.
    <HoverTooltip title={label} placement="right">
      <button type="button" className={styles.toggle} aria-label={label} onClick={onToggle}>
        {/* A panel with its sidebar: the same picture in both states, like most apps use. */}
        <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true">
          <rect x="2.75" y="3.75" width="14.5" height="12.5" rx="2.25" />
          <path d="M7.75 3.75v12.5" />
        </svg>
      </button>
    </HoverTooltip>
  );
};
