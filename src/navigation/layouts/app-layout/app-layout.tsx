import { App as AntApp, Drawer, Layout } from 'antd';
import { useState } from 'react';
import { Outlet } from 'react-router';

import { useFormFactor } from '@/hooks';

import { AppHeader, AppNavigation, DemoBanner } from './components';
import { DRAWER_WIDTH, SIDER_COLLAPSED_WIDTH, SIDER_WIDTH } from './constants';
import styles from './styles.module.css';

export const AppLayout = () => {
  const { isMobile, isTablet } = useFormFactor();
  const { message } = AntApp.useApp();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleDrawerOpen = () => {
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
  };

  // Wired to the workspace reset endpoint in Stage 3.
  const handleReset = () => {
    void message.info('Resetting demo data will be available soon.');
  };

  return (
    <Layout className={styles.root}>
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
    </Layout>
  );
};
