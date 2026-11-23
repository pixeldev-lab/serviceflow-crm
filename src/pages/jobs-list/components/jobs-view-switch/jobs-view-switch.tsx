import { Segmented } from 'antd';
import { useEffect, useRef } from 'react';

import type { JobsViewType } from '../../types';
import { VIEW_OPTIONS } from './constants';
import styles from './styles.module.css';
import type { JobsViewSwitchPropsInterface } from './types';

/** The same jobs as a table or as a board by status. */
export const JobsViewSwitch = (props: JobsViewSwitchPropsInterface) => {
  const { value, onChange } = props;
  const requestedRef = useRef(value);

  useEffect(() => {
    requestedRef.current = value;
  }, [value]);

  // antd reports an arrow key twice (its own handler and the radio's); one history entry is enough.
  const handleChange = (view: JobsViewType) => {
    if (view !== requestedRef.current) {
      requestedRef.current = view;
      onChange(view);
    }
  };

  return (
    <Segmented<JobsViewType>
      className={styles.switch}
      options={VIEW_OPTIONS}
      value={value}
      onChange={handleChange}
      aria-label="View"
      // The group is a Tab stop of its own in antd; the chosen option is enough.
      tabIndex={-1}
    />
  );
};
