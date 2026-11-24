import { Button, Drawer } from 'antd';
import { useRef } from 'react';

import { SIDE_PANEL_WIDTH } from './constants';
import styles from './styles.module.css';
import type { FilterSheetPropsInterface } from './types';

/** List filters in a bottom sheet (its height follows the content) or in a panel on the right. */
export const FilterSheet = (props: FilterSheetPropsInterface) => {
  const {
    open,
    onClose,
    children,
    onReset,
    resultCount,
    hasActiveFilters,
    placement = 'bottom',
  } = props;
  const showButtonRef = useRef<HTMLButtonElement>(null);
  const isBottom = placement === 'bottom';
  const showLabel =
    resultCount === null
      ? 'Show results'
      : `Show ${resultCount} ${resultCount === 1 ? 'result' : 'results'}`;

  // Reset becomes disabled with the click, which would drop the focus out of the dialog.
  const handleReset = () => {
    showButtonRef.current?.focus();
    onReset();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement={placement}
      size={isBottom ? undefined : SIDE_PANEL_WIDTH}
      title="Filters"
      classNames={{
        wrapper: isBottom ? styles.wrapper : undefined,
        section: isBottom ? styles.section : undefined,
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
            {showLabel}
          </Button>
        </div>
      }
    >
      <div className={styles.fields}>{children}</div>
    </Drawer>
  );
};
