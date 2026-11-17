import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { CLIENT_LIMITS } from '@shared/schemas';
import { Button, Card, Form, Input, InputNumber, Tooltip } from 'antd';

import { EMPTY_PROPERTY, PROPERTY_RULES } from '../../constants';
import { getRemoveHint } from './helpers';
import styles from './styles.module.css';
import type { PropertiesFieldsPropsInterface } from './types';

export const PropertiesFields = (props: PropertiesFieldsPropsInterface) => {
  const { propertyJobs } = props;
  const form = Form.useFormInstance();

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

              return (
                <fieldset key={field.key} className={styles.property}>
                  <div className={styles.header}>
                    <legend className={styles.legend}>Property {index + 1}</legend>
                    <Tooltip title={removeHint}>
                      <Button
                        type="text"
                        icon={<DeleteOutlined />}
                        aria-label={`Remove property ${index + 1}`}
                        disabled={jobsCount > 0 || fields.length === 1}
                        onClick={() => remove(field.name)}
                      />
                    </Tooltip>
                  </div>
                  <Form.Item name={[field.name, 'id']} hidden>
                    <Input />
                  </Form.Item>
                  <div className={styles.grid}>
                    <Form.Item
                      className={styles.label}
                      name={[field.name, 'label']}
                      label="Label"
                      rules={PROPERTY_RULES.label}
                      required
                    >
                      <Input placeholder="Home, Office, Lake house" />
                    </Form.Item>
                    <Form.Item
                      className={styles.street}
                      name={[field.name, 'street']}
                      label="Street address"
                      rules={PROPERTY_RULES.street}
                      required
                    >
                      <Input placeholder="1200 Live Oak Ln" autoComplete="street-address" />
                    </Form.Item>
                    <Form.Item
                      className={styles.city}
                      name={[field.name, 'city']}
                      label="City"
                      rules={PROPERTY_RULES.city}
                      required
                    >
                      <Input autoComplete="address-level2" />
                    </Form.Item>
                    <Form.Item
                      className={styles.state}
                      name={[field.name, 'state']}
                      label="State"
                      rules={PROPERTY_RULES.state}
                      required
                    >
                      <Input maxLength={2} autoComplete="address-level1" />
                    </Form.Item>
                    <Form.Item
                      className={styles.zip}
                      name={[field.name, 'zip']}
                      label="ZIP"
                      rules={PROPERTY_RULES.zip}
                      required
                    >
                      <Input inputMode="numeric" autoComplete="postal-code" />
                    </Form.Item>
                    <Form.Item
                      className={styles.area}
                      name={[field.name, 'areaSqft']}
                      label="Area"
                      rules={PROPERTY_RULES.areaSqft}
                      required
                    >
                      <InputNumber
                        className={styles.number}
                        min={0}
                        step={100}
                        suffix="sq ft"
                        controls={false}
                      />
                    </Form.Item>
                  </div>
                </fieldset>
              );
            })}
          </div>
        </Card>
      )}
    </Form.List>
  );
};
