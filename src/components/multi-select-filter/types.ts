import type { SelectProps } from 'antd';

export type MultiSelectFilterPropsInterface = Omit<
  SelectProps,
  'mode' | 'maxTagCount' | 'maxTagPlaceholder' | 'allowClear'
>;
