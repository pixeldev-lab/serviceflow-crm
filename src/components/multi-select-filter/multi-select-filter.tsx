import { Select } from 'antd';

import { getOmittedLabel } from './helpers';
import styles from './styles.module.css';
import type { MultiSelectFilterPropsInterface } from './types';

/** Multi-select for list filters: the first chosen item is always visible, the rest are "+N". */
export const MultiSelectFilter = (props: MultiSelectFilterPropsInterface) => {
  const { className, ...rest } = props;

  return (
    <Select
      {...rest}
      className={className ? `${styles.select} ${className}` : styles.select}
      mode="multiple"
      maxTagCount={1}
      maxTagPlaceholder={getOmittedLabel}
      allowClear
    />
  );
};
