import type { FormItemProps, SegmentedProps } from 'antd';

export interface SegmentedFieldPropsInterface {
  name: FormItemProps['name'];
  label: string;
  options: SegmentedProps['options'];
}
