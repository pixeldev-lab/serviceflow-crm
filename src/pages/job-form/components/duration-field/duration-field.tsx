import { Button, Form, Select } from 'antd';
import { useId, useRef } from 'react';

import { useServicesQuery } from '@/api';
import { DURATION_OPTIONS } from '@/constants';
import { formatDuration } from '@/helpers';

import { JOB_RULES } from '../../constants';
import { getEstimatedDuration } from '../../helpers';
import type { JobFormValuesInterface } from '../../types';
import styles from './styles.module.css';
import type { DurationFieldPropsInterface } from './types';

/**
 * Duration of the job with the estimate from its services. A new job follows the estimate until
 * the user changes it (see `JobFormContent`); afterwards, and on a saved job, it is only offered.
 */
export const DurationField = (props: DurationFieldPropsInterface) => {
  const { savedItems } = props;
  const form = Form.useFormInstance<JobFormValuesInterface>();
  const lineItems = Form.useWatch('lineItems', form);
  const durationMinutes = Form.useWatch('durationMinutes', form);
  const servicesQuery = useServicesQuery({ includeInactive: true });
  const labelId = useId();
  const hintRef = useRef<HTMLSpanElement>(null);
  const estimate = getEstimatedDuration(lineItems ?? [], servicesQuery.data ?? []);
  // A saved job keeps its planned time; the estimate matters only after its services changed.
  const savedEstimate = savedItems && getEstimatedDuration(savedItems, servicesQuery.data ?? []);
  const isHintShown = estimate !== null && estimate !== savedEstimate;

  const handleUseEstimate = () => {
    // Not touched any more: a new job follows its services again.
    form.setFields([{ name: 'durationMinutes', value: estimate ?? undefined, touched: false }]);
    // The button goes away; the field itself would open the keyboard on phones.
    hintRef.current?.focus();
  };

  const hint = isHintShown && (
    <span ref={hintRef} tabIndex={-1} role="status" className={styles.hint}>
      {estimate === durationMinutes ? (
        'Estimated from the services.'
      ) : (
        <>
          <span id={labelId}>Services take about {formatDuration(estimate)}. </span>
          <Button
            type="link"
            className={styles.use}
            aria-describedby={labelId}
            onClick={handleUseEstimate}
          >
            Use {formatDuration(estimate)}
          </Button>
        </>
      )}
    </span>
  );

  return (
    <Form.Item
      name="durationMinutes"
      label="Duration"
      rules={JOB_RULES.durationMinutes}
      required
      extra={hint || undefined}
    >
      <Select options={DURATION_OPTIONS} showSearch optionFilterProp="label" />
    </Form.Item>
  );
};
