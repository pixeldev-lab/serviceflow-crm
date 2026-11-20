import { LeftOutlined, RightOutlined } from '@ant-design/icons';

import { HoverTooltip } from '@/components';

import styles from './styles.module.css';
import type { SiderTogglePropsInterface } from './types';

/** Round button on the sidebar's right edge that collapses or expands the desktop sidebar. */
export const SiderToggle = (props: SiderTogglePropsInterface) => {
  const { isCollapsed, onToggle } = props;
  const label = isCollapsed ? 'Expand sidebar' : 'Collapse sidebar';

  return (
    // Always wrapped, so toggling does not remount the button and it keeps focus.
    <HoverTooltip title={label} placement="right">
      <button type="button" className={styles.toggle} aria-label={label} onClick={onToggle}>
        {isCollapsed ? <RightOutlined /> : <LeftOutlined />}
      </button>
    </HoverTooltip>
  );
};
