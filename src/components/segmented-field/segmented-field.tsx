import { Form, Segmented } from 'antd';
import { useId } from 'react';

import styles from './styles.module.css';
import type { SegmentedFieldPropsInterface } from './types';

/**
 * Form field for a Segmented control. A Form.Item label would render
 * `<label for>` pointing at the control's div, which is not a form element,
 * so the label is plain text referenced with aria-labelledby instead.
 */
export const SegmentedField = (props: SegmentedFieldPropsInterface) => {
  const { name, label, options } = props;
  const labelId = useId();

  return (
    <div className={styles.field}>
      <div id={labelId} className={styles.label}>
        {label}
      </div>
      <Form.Item name={name} noStyle>
        <Segmented options={options} aria-labelledby={labelId} />
      </Form.Item>
    </div>
  );
};
