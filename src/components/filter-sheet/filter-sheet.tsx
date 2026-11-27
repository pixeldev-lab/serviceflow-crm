import { Button, Drawer } from 'antd';
import { useRef } from 'react';

import { useCanHover, useFormFactor, useTouchScrollLock, useVisibleBottomGap } from '@/hooks';

import { ResultsLabel } from './components';
import { SIDE_PANEL_WIDTH } from './constants';
import { getDrawerLayer } from './helpers';
import styles from './styles.module.css';
import type { FilterSheetPropsInterface } from './types';

/**
 * List filters: a bottom sheet on phones (its height follows the content), elsewhere a panel on the
 * right, next to the list. Phones and tablets get no ×: "Show results" closes it, so do the dimmed
 * page and Escape. On touch screens a swipe on it never scrolls the list behind, and it stays above
 * the bottom bar of the browser.
 */
export const FilterSheet = (props: FilterSheetPropsInterface) => {
  const { open, onClose, children, onReset, resultCount, isCountLoading, hasActiveFilters } = props;
  const { isMobile, isDesktop } = useFormFactor();
  const showButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const canHover = useCanHover();

  // Also the side panel of a touch tablet: a swipe on it scrolled the list behind.
  const isTouch = !canHover;

  useTouchScrollLock(panelRef, open && isTouch);
  useVisibleBottomGap(panelRef, getDrawerLayer, open && (isMobile || isTouch));

  // Reset becomes disabled with the click, which would drop the focus out of the dialog.
  const handleReset = () => {
    showButtonRef.current?.focus();
    onReset();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement={isMobile ? 'bottom' : 'right'}
      size={isMobile ? undefined : SIDE_PANEL_WIDTH}
      title="Filters"
      // A touch tablet turned to a desktop width is still a tablet.
      closable={isDesktop && !isTouch}
      panelRef={panelRef}
      classNames={{
        wrapper: styles.wrapper,
        section: isMobile ? styles.section : undefined,
        body: styles.body,
      }}
      footer={
        <div className={styles.footer}>
          <Button onClick={handleReset} disabled={!hasActiveFilters}>
            Reset
          </Button>
          <Button
            ref={showButtonRef}
            type="primary"
            className={styles.showButton}
            onClick={onClose}
          >
            <ResultsLabel count={resultCount} isLoading={isCountLoading} />
          </Button>
        </div>
      }
    >
      <div className={styles.fields}>{children}</div>
    </Drawer>
  );
};
