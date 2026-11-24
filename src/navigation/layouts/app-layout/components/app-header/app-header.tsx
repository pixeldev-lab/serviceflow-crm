import { MenuOutlined } from '@ant-design/icons';
import { Button, Layout } from 'antd';

import { AppLogo } from '../app-logo';
import { CommandPalette } from '../command-palette';
import { DemoBanner } from '../demo-banner';
import { GettingStartedButton } from '../getting-started-button';
import { ThemeToggle } from '../theme-toggle';
import { UserBadge } from '../user-badge';
import styles from './styles.module.css';
import type { AppHeaderPropsInterface } from './types';

export const AppHeader = (props: AppHeaderPropsInterface) => {
  const { isMobile, hasDemoNotice, isMenuOpen, onMenuClick, onReset, menuButtonRef } = props;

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
        {hasDemoNotice && <DemoBanner isInline onReset={onReset} />}
      </div>
      <div className={styles.end}>
        <CommandPalette isCompact={isMobile} />
        <GettingStartedButton isCompact={isMobile} />
        <ThemeToggle />
        <UserBadge isCompact={isMobile} />
      </div>
    </Layout.Header>
  );
};
