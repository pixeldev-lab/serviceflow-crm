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
  const textId = useId();
  const hintRef = useRef<HTMLSpanElement>(null);
  const estimate = getEstimatedDuration(lineItems ?? [], servicesQuery.data ?? []);
  // A saved job keeps its planned time; the estimate matters only after its services changed.
  const savedEstimate = savedItems && getEstimatedDuration(savedItems, servicesQuery.data ?? []);
  const isEstimateUsed = estimate === durationMinutes;
  const isHintShown = estimate !== null && estimate !== savedEstimate;

  const handleUseEstimate = () => {
    // Not touched any more: a new job follows its services again.
    form.setFields([{ name: 'durationMinutes', value: estimate ?? undefined, touched: false }]);
    // The button goes away; the field itself would open the keyboard on phones.
    hintRef.current?.focus();
  };

  const hint = isHintShown && (
    <span ref={hintRef} tabIndex={-1} className={styles.hint}>
      <span id={textId} role="status">
        {isEstimateUsed
          ? 'Estimated from the services.'
          : `Services take about ${formatDuration(estimate)}.`}
      </span>
      {!isEstimateUsed && (
        <>
          {' '}
          <Button
            type="link"
            className={styles.use}
            aria-describedby={textId}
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
