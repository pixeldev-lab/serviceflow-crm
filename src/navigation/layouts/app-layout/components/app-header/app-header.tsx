import { MenuOutlined } from '@ant-design/icons';
import { Button, Layout } from 'antd';

import { AppLogo } from '../app-logo';
import { CommandPalette } from '../command-palette';
import { GettingStartedButton } from '../getting-started-button';
import { ThemeToggle } from '../theme-toggle';
import { UserBadge } from '../user-badge';
import styles from './styles.module.css';
import type { AppHeaderPropsInterface } from './types';

export const AppHeader = (props: AppHeaderPropsInterface) => {
  const { isMobile, isMenuOpen, onMenuClick, menuButtonRef } = props;

  return (
    <Layout.Header className={styles.header}>
      <div className={styles.start}>
        {isMobile && (
          <>
            <Button
              ref={menuButtonRef}
              type="text"
              icon={<MenuOutlined />}
              aria-label="Open navigation"
              aria-expanded={isMenuOpen}
              onClick={onMenuClick}
            />
            <span className={styles.mobileLogo}>
              <AppLogo isCompact />
            </span>
          </>
        )}
        {!isMobile && <CommandPalette />}
      </div>
      <div className={styles.end}>
        {isMobile && <CommandPalette isCompact />}
        <GettingStartedButton isCompact={isMobile} />
        <ThemeToggle />
        <UserBadge isCompact={isMobile} />
      </div>
    </Layout.Header>
  );
};
