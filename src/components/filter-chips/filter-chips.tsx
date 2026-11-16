import { Tag } from 'antd';

import styles from './styles.module.css';
import type { FilterChipsPropsInterface } from './types';

/** Tap-friendly single choice for filter sheets. */
export const FilterChips = <ValueType extends string>(
  props: FilterChipsPropsInterface<ValueType>,
) => {
  const { options, value, onChange, isRequired = false } = props;

  const handleChange = (nextValue: ValueType | null) => {
    if (nextValue === null && isRequired) {
      return;
    }

    onChange(nextValue);
  };

  return (
    <Tag.CheckableTagGroup<ValueType>
      className={styles.group}
      classNames={{ item: styles.chip }}
      options={options}
      value={value}
      onChange={handleChange}
    />
  );
};
