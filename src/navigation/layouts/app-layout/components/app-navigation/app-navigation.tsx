import { Menu } from 'antd';
import { useLocation } from 'react-router';

import { useCanHover } from '@/hooks';

import { AppLogo } from '../app-logo';
import { SiderToggle } from './components';
import { CLOSED_TOOLTIP, MAIN_NAVIGATION_ITEMS, SECONDARY_NAVIGATION_ITEMS } from './constants';
import { getSelectedKeys, toMenuItems } from './helpers';
import styles from './styles.module.css';
import type { AppNavigationPropsInterface } from './types';

const MAIN_MENU_ITEMS = toMenuItems(MAIN_NAVIGATION_ITEMS);
const SECONDARY_MENU_ITEMS = toMenuItems(SECONDARY_NAVIGATION_ITEMS);

export const AppNavigation = (props: AppNavigationPropsInterface) => {
  const { isCollapsed = false, onNavigate, onToggleCollapse } = props;
  const { pathname } = useLocation();
  const canHover = useCanHover();
  const selectedKeys = getSelectedKeys(pathname);
  // A collapsed menu brings its own tooltips; on touch screens a tap would leave one open.
  const tooltip = canHover ? undefined : CLOSED_TOOLTIP;

  return (
    <nav className={styles.navigation} aria-label="Main navigation">
      <div className={isCollapsed ? styles.headerCollapsed : styles.header}>
        <AppLogo isCompact={isCollapsed} />
        {onToggleCollapse && <SiderToggle isCollapsed={isCollapsed} onToggle={onToggleCollapse} />}
      </div>
      {/* Each item is a link and takes its own Tab stop; the list itself must not take one. */}
      <Menu
        className={styles.menu}
        tabIndex={-1}
        theme="dark"
        mode="inline"
        inlineCollapsed={isCollapsed}
        selectedKeys={selectedKeys}
        tooltip={tooltip}
        items={MAIN_MENU_ITEMS}
        onClick={onNavigate}
      />
      <Menu
        className={styles.secondaryMenu}
        tabIndex={-1}
        theme="dark"
        mode="inline"
        inlineCollapsed={isCollapsed}
        selectedKeys={selectedKeys}
        tooltip={tooltip}
        items={SECONDARY_MENU_ITEMS}
        onClick={onNavigate}
      />
    </nav>
  );
};
