import { Drawer, Layout } from 'antd';
import { useRef, useState } from 'react';
import { Outlet, ScrollRestoration, useNavigation } from 'react-router';

import { useFormFactor, useHorizontalSlide, useResetDemoData } from '@/hooks';

import { AppHeader, AppNavigation, DemoBanner, SkipLink } from './components';
import { DRAWER_WIDTH, MAIN_CONTENT_ID, SIDER_COLLAPSED_WIDTH, SIDER_WIDTH } from './constants';
import {
  getScrollRestorationKey,
  getStoredSiderCollapsed,
  isFocusLost,
  storeSiderCollapsed,
} from './helpers';
import styles from './styles.module.css';

export const AppLayout = () => {
  const { isMobile, isTablet, isDesktop } = useFormFactor();
  const handleReset = useResetDemoData();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  // The desktop choice is remembered; a tablet always gets the compact sidebar.
  const [isSiderCollapsed, setIsSiderCollapsed] = useState(getStoredSiderCollapsed);
  const isNavigationCollapsed = isTablet || isSiderCollapsed;
  // Closing by Escape or the mask returns focus to the menu button; closing by a link must
  // not, or it would take focus away from the new page's heading.
  const [shouldRestoreFocus, setShouldRestoreFocus] = useState(true);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const prepareMainSlide = useHorizontalSlide(mainRef);
  const drawerNavigationRef = useRef<HTMLDivElement>(null);
  // A page whose chunk has not been prefetched yet keeps the previous page until it loads.
  const isPageLoading = useNavigation().state === 'loading';

  const handleDrawerOpen = () => {
    setShouldRestoreFocus(true);
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
  };

  // A link to the page that is already open (or a tab of the same page) mounts no new heading,
  // so nothing takes focus after the drawer hides the link; return it to the menu button.
  const handleDrawerOpenChange = (isOpen: boolean) => {
    if (!isOpen && isFocusLost(drawerNavigationRef.current)) {
      menuButtonRef.current?.focus();
    }
  };

  const handleSiderToggle = () => {
    prepareMainSlide();
    storeSiderCollapsed(!isSiderCollapsed);
    setIsSiderCollapsed(!isSiderCollapsed);
  };

  const handleDrawerNavigate = () => {
    setShouldRestoreFocus(false);
    setIsDrawerOpen(false);
  };

  return (
    <Layout className={styles.root}>
      <SkipLink targetId={MAIN_CONTENT_ID} />
      {isPageLoading && (
        <div className={styles.pageProgress} role="progressbar" aria-label="Loading page" />
      )}
      {isMobile ? (
        <Drawer
          placement="left"
          size={DRAWER_WIDTH}
          open={isDrawerOpen}
          closable={false}
          aria-label="Navigation"
          focusable={{ focusTriggerAfterClose: shouldRestoreFocus }}
          onClose={handleDrawerClose}
          afterOpenChange={handleDrawerOpenChange}
          classNames={{ body: styles.drawerBody }}
        >
          <Layout.Sider ref={drawerNavigationRef} className={styles.drawerSider} width="100%">
            <AppNavigation onNavigate={handleDrawerNavigate} />
          </Layout.Sider>
        </Drawer>
      ) : (
        <Layout.Sider
          className={styles.sider}
          width={SIDER_WIDTH}
          collapsedWidth={SIDER_COLLAPSED_WIDTH}
          collapsed={isNavigationCollapsed}
          trigger={null}
        >
          <AppNavigation
            isSidebar
            isCollapsed={isNavigationCollapsed}
            onToggleCollapse={isDesktop ? handleSiderToggle : undefined}
          />
        </Layout.Sider>
      )}
      <Layout ref={mainRef} className={styles.main}>
        {!isDesktop && <DemoBanner onReset={handleReset} />}
        <AppHeader
          isMobile={isMobile}
          hasDemoNotice={isDesktop}
          isMenuOpen={isDrawerOpen}
          onMenuClick={handleDrawerOpen}
          onReset={handleReset}
          menuButtonRef={menuButtonRef}
        />
        <Layout.Content id={MAIN_CONTENT_ID} tabIndex={-1} className={styles.content}>
          <div className={styles.container}>
            <Outlet />
          </div>
        </Layout.Content>
      </Layout>
      {/* New pages open at the top; back/forward restores the previous position. */}
      <ScrollRestoration getKey={getScrollRestorationKey} />
    </Layout>
  );
};
