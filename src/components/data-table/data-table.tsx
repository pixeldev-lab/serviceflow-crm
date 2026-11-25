import { Table } from 'antd';
import { useLayoutEffect, useRef, useState } from 'react';

import { observeLayout } from '@/helpers';

import { DEFAULT_BOTTOM_OFFSET, MIN_BODY_HEIGHT } from './constants';
import { getBodyHeight } from './helpers';
import styles from './styles.module.css';
import type { DataTablePropsInterface } from './types';

/**
 * Table for list pages: scrolls horizontally below `minWidth` and fits the window height,
 * with a fixed header and pagination that is always on screen.
 */
export const DataTable = <RecordType extends object>(
  props: DataTablePropsInterface<RecordType>,
) => {
  const { minWidth, bottomOffset = DEFAULT_BOTTOM_OFFSET, ...tableProps } = props;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [bodyHeight, setBodyHeight] = useState(MIN_BODY_HEIGHT);

  // Before paint, so the table never shows the minimum height first.
  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;

    if (!wrapper) {
      return undefined;
    }

    return observeLayout(wrapper, () => {
      setBodyHeight(getBodyHeight(wrapper, bottomOffset));
    });
  }, [bottomOffset]);

  return (
    <div ref={wrapperRef} className={styles.root}>
      <Table<RecordType> {...tableProps} scroll={{ x: minWidth, y: bodyHeight }} />
    </div>
  );
};
