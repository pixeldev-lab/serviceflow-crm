import { PlusOutlined } from '@ant-design/icons';
import { JOB_LIMITS } from '@shared/schemas';
import { Button, Card, Form, Input } from 'antd';
import { useRef } from 'react';

import { JOB_RULES } from '../../constants';
import type { JobFormValuesInterface } from '../../types';
import { LineItemsFields, type LineItemsFieldsHandleInterface } from '../line-items-fields';
import { NO_SAVED_ITEMS } from './constants';
import type { WorkFieldsPropsInterface } from './types';

/** Title and services of the job: a new job takes its title from the first service. */
export const WorkFields = (props: WorkFieldsPropsInterface) => {
  const { savedItems } = props;
  const form = Form.useFormInstance<JobFormValuesInterface>();
  const lineItems = Form.useWatch('lineItems', form) ?? [];
  // The button sits in the card header, outside the list: the title must not be part of it.
  const lineItemsRef = useRef<LineItemsFieldsHandleInterface>(null);

  const handleAddService = () => {
    lineItemsRef.current?.add();
  };

  return (
    <Card
      title="Work"
      extra={
        <Button
          type="link"
          icon={<PlusOutlined />}
          onClick={handleAddService}
          disabled={lineItems.length >= JOB_LIMITS.maxLineItems}
        >
          Add service
        </Button>
      }
    >
      <Form.Item name="title" label="Title" rules={JOB_RULES.title} required>
        <Input
          placeholder={
            savedItems ? 'Spring clean-up, Weekly mowing…' : 'Filled in from the first service'
          }
          maxLength={80}
          showCount
        />
      </Form.Item>
      <Form.List name="lineItems">
        {(fields, operations) => (
          <LineItemsFields
            ref={lineItemsRef}
            fields={fields}
            operations={operations}
            savedItems={savedItems ?? NO_SAVED_ITEMS}
          />
        )}
      </Form.List>
    </Card>
  );
};
