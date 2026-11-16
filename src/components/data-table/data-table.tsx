import { Table } from 'antd';
import { useEffect, useRef, useState } from 'react';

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

  useEffect(() => {
    const wrapper = wrapperRef.current;

    if (!wrapper) {
      return undefined;
    }

    const updateHeight = () => {
      setBodyHeight(getBodyHeight(wrapper, bottomOffset));
    };

    // Fires once on observe and again whenever the layout above or the table itself changes.
    const resizeObserver = new ResizeObserver(updateHeight);
    resizeObserver.observe(document.body);
    resizeObserver.observe(wrapper);
    window.addEventListener('resize', updateHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, [bottomOffset]);

  return (
    <div ref={wrapperRef} className={styles.root}>
      <Table<RecordType> {...tableProps} scroll={{ x: minWidth, y: bodyHeight }} />
    </div>
  );
};
