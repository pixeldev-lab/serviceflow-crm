import { Tag } from 'antd';

import styles from './styles.module.css';
import type { FilterChipsPropsType } from './types';

/** Tap-friendly choice for filter sheets: one option, or several with `isMultiple`. */
export const FilterChips = <ValueType extends string>(props: FilterChipsPropsType<ValueType>) => {
  if (props.isMultiple) {
    const { options, value, onChange } = props;

    return (
      <Tag.CheckableTagGroup<ValueType>
        multiple
        className={styles.group}
        classNames={{ item: styles.chip }}
        options={options}
        value={value}
        onChange={onChange}
      />
    );
  }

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
