import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';

import styles from './styles.module.css';
import type { SiderTogglePropsInterface } from './types';

export const SiderToggle = (props: SiderTogglePropsInterface) => {
  const { isCollapsed, onToggle } = props;
  const Icon = isCollapsed ? MenuUnfoldOutlined : MenuFoldOutlined;

  return (
    // Always wrapped, so toggling does not remount the button and it keeps focus.
    <Tooltip title={isCollapsed ? 'Expand sidebar' : undefined} placement="right">
      <button
        type="button"
        className={isCollapsed ? styles.toggleCollapsed : styles.toggle}
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        onClick={onToggle}
      >
        <Icon className={styles.icon} />
        {!isCollapsed && <span>Collapse</span>}
      </button>
    </Tooltip>
  );
};
