import { Button, Drawer } from 'antd';

import styles from './styles.module.css';
import type { FilterSheetPropsInterface } from './types';

/** Bottom sheet with list filters; its height follows the content. */
export const FilterSheet = (props: FilterSheetPropsInterface) => {
  const { open, onClose, children, onReset, resultCount, hasActiveFilters } = props;
  const showLabel =
    resultCount === null
      ? 'Show results'
      : `Show ${resultCount} ${resultCount === 1 ? 'result' : 'results'}`;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="bottom"
      title="Filters"
      classNames={{ wrapper: styles.wrapper, section: styles.section, body: styles.body }}
      footer={
        <div className={styles.footer}>
          <Button onClick={onReset} disabled={!hasActiveFilters}>
            Reset
          </Button>
          <Button type="primary" className={styles.showButton} onClick={onClose}>
            {showLabel}
          </Button>
        </div>
      }
    >
      <div className={styles.fields}>{children}</div>
    </Drawer>
  );
};
