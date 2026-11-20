import { Menu } from 'antd';
import { useLocation } from 'react-router';

import { AppLogo } from '../app-logo';
import { SiderToggle } from './components';
import { MAIN_NAVIGATION_ITEMS, SECONDARY_NAVIGATION_ITEMS } from './constants';
import { getSelectedKeys, toMenuItems } from './helpers';
import styles from './styles.module.css';
import type { AppNavigationPropsInterface } from './types';

const MAIN_MENU_ITEMS = toMenuItems(MAIN_NAVIGATION_ITEMS);
const SECONDARY_MENU_ITEMS = toMenuItems(SECONDARY_NAVIGATION_ITEMS);

export const AppNavigation = (props: AppNavigationPropsInterface) => {
  const { isCollapsed = false, onNavigate, onToggleCollapse } = props;
  const { pathname } = useLocation();
  const selectedKeys = getSelectedKeys(pathname);

  return (
    <nav className={styles.navigation} aria-label="Main navigation">
      {/* The collapse toggle sits next to the logo; in the narrow sidebar it goes below the mark. */}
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
        items={SECONDARY_MENU_ITEMS}
        onClick={onNavigate}
      />
    </nav>
  );
};
