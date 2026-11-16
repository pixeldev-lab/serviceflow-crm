import { MenuOutlined } from '@ant-design/icons';
import { Button, Layout } from 'antd';

import { AppLogo } from '../app-logo';
import { ThemeToggle } from '../theme-toggle';
import { UserBadge } from '../user-badge';
import styles from './styles.module.css';
import type { AppHeaderPropsInterface } from './types';

export const AppHeader = (props: AppHeaderPropsInterface) => {
  const { isMobile, onMenuClick } = props;

  return (
    <Layout.Header className={styles.header}>
      <div className={styles.start}>
        {isMobile && (
          <>
            <Button
              type="text"
              icon={<MenuOutlined />}
              aria-label="Open navigation"
              onClick={onMenuClick}
            />
            <span className={styles.mobileLogo}>
              <AppLogo isCompact />
            </span>
          </>
        )}
      </div>
      <div className={styles.end}>
        <ThemeToggle />
        <UserBadge isCompact={isMobile} />
      </div>
    </Layout.Header>
  );
};
