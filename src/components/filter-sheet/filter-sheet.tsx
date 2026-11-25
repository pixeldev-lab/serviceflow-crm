import { Button, Drawer } from 'antd';
import { useRef } from 'react';

import { useFormFactor } from '@/hooks';

import { ResultsLabel } from './components';
import { SIDE_PANEL_WIDTH } from './constants';
import styles from './styles.module.css';
import type { FilterSheetPropsInterface } from './types';

/**
 * List filters: a bottom sheet on phones (its height follows the content), elsewhere a panel on the
 * right, next to the list.
 */
export const FilterSheet = (props: FilterSheetPropsInterface) => {
  const { open, onClose, children, onReset, resultCount, isCountLoading, hasActiveFilters } = props;
  const { isMobile } = useFormFactor();
  const showButtonRef = useRef<HTMLButtonElement>(null);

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
      classNames={{
        wrapper: isMobile ? styles.wrapper : undefined,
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
