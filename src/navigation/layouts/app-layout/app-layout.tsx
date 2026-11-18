import { Drawer, Layout } from 'antd';
import { useState } from 'react';
import { Outlet, ScrollRestoration, useNavigation } from 'react-router';

import { useFormFactor, useResetDemoData } from '@/hooks';

import { AppHeader, AppNavigation, DemoBanner, WelcomeModal } from './components';
import { DRAWER_WIDTH, SIDER_COLLAPSED_WIDTH, SIDER_WIDTH } from './constants';
import styles from './styles.module.css';

export const AppLayout = () => {
  const { isMobile, isTablet } = useFormFactor();
  const handleReset = useResetDemoData();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  // A page whose chunk has not been prefetched yet keeps the previous page until it loads.
  const isPageLoading = useNavigation().state === 'loading';

  const handleDrawerOpen = () => {
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
  };

  return (
    <Layout className={styles.root}>
      {isPageLoading && (
        <div className={styles.pageProgress} role="progressbar" aria-label="Loading page" />
      )}
      {isMobile ? (
        <Drawer
          placement="left"
          size={DRAWER_WIDTH}
          open={isDrawerOpen}
          closable={false}
          onClose={handleDrawerClose}
          classNames={{ body: styles.drawerBody }}
        >
          <Layout.Sider className={styles.drawerSider} width="100%">
            <AppNavigation onNavigate={handleDrawerClose} />
          </Layout.Sider>
        </Drawer>
      ) : (
        <Layout.Sider
          className={styles.sider}
          width={SIDER_WIDTH}
          collapsedWidth={SIDER_COLLAPSED_WIDTH}
          collapsed={isTablet}
          trigger={null}
        >
          <AppNavigation isCollapsed={isTablet} />
        </Layout.Sider>
      )}
      <Layout className={styles.main}>
        <DemoBanner onReset={handleReset} />
        <AppHeader isMobile={isMobile} onMenuClick={handleDrawerOpen} />
        <Layout.Content className={styles.content}>
          <div className={styles.container}>
            <Outlet />
          </div>
        </Layout.Content>
      </Layout>
      <WelcomeModal />
      {/* New pages open at the top; back/forward restores the previous position. */}
      <ScrollRestoration />
    </Layout>
  );
};
