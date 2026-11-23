import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { CLIENT_LIMITS } from '@shared/schemas';
import { Button, Card, Form, Input } from 'antd';
import { useId } from 'react';

import { HoverTooltip, PropertyAddressFields } from '@/components';
import { EMPTY_PROPERTY } from '@/constants';

import { getRemoveHint } from './helpers';
import styles from './styles.module.css';
import type { PropertiesFieldsPropsInterface } from './types';

export const PropertiesFields = (props: PropertiesFieldsPropsInterface) => {
  const { propertyJobs } = props;
  const form = Form.useFormInstance();
  const hintIdPrefix = useId();

  return (
    <Form.List name="properties">
      {(fields, { add, remove }) => (
        <Card
          title="Properties"
          extra={
            <Button
              type="link"
              icon={<PlusOutlined />}
              onClick={() => add({ ...EMPTY_PROPERTY })}
              disabled={fields.length >= CLIENT_LIMITS.maxProperties}
            >
              Add property
            </Button>
          }
        >
          <div className={styles.list}>
            {fields.map((field, index) => {
              const propertyId: unknown = form.getFieldValue(['properties', field.name, 'id']);
              const jobsCount =
                typeof propertyId === 'string' ? (propertyJobs.get(propertyId) ?? 0) : 0;
              const removeHint = getRemoveHint(jobsCount, fields.length);
              // A property with jobs says why in text: a disabled button cannot show a tooltip
              // on touch screens. The other hints stay tooltips (obvious from the form).
              const hasJobs = jobsCount > 0;
              const hintId = `${hintIdPrefix}-${field.key}`;

              return (
                <fieldset key={field.key} className={styles.property}>
                  <div className={styles.header}>
                    <legend className={styles.legend}>Property {index + 1}</legend>
                    <div className={styles.remove}>
                      {hasJobs && (
                        <span id={hintId} className={styles.removeHint}>
                          {removeHint}
                        </span>
                      )}
                      <HoverTooltip title={hasJobs ? undefined : removeHint}>
                        <Button
                          type="text"
                          icon={<DeleteOutlined />}
                          aria-label={`Remove property ${index + 1}`}
                          aria-describedby={hasJobs ? hintId : undefined}
                          disabled={hasJobs || fields.length === 1}
                          onClick={() => remove(field.name)}
                        />
                      </HoverTooltip>
                    </div>
                  </div>
                  <Form.Item name={[field.name, 'id']} hidden>
                    <Input />
                  </Form.Item>
                  <PropertyAddressFields path={[field.name]} />
                </fieldset>
              );
            })}
          </div>
        </Card>
      )}
    </Form.List>
  );
};
