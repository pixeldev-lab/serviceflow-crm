import { Button, Drawer } from 'antd';
import { useRef } from 'react';

import styles from './styles.module.css';
import type { FilterSheetPropsInterface } from './types';

/** Bottom sheet with list filters; its height follows the content. */
export const FilterSheet = (props: FilterSheetPropsInterface) => {
  const { open, onClose, children, onReset, resultCount, hasActiveFilters } = props;
  const showButtonRef = useRef<HTMLButtonElement>(null);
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
      placement="bottom"
      title="Filters"
      classNames={{ wrapper: styles.wrapper, section: styles.section, body: styles.body }}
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
