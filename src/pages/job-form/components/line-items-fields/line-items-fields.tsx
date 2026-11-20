import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { JOB_LIMITS } from '@shared/schemas';
import { Button, Card, Form, Input, Select, Typography } from 'antd';
import { useMemo } from 'react';

import { HoverTooltip } from '@/components';
import { useServicesQuery } from '@/api';
import { formatMoney } from '@/helpers';

import { EMPTY_LINE_ITEM, LINE_ITEM_RULES } from '../../constants';
import { getLineTotalCents, getUnitPriceCents } from '../../helpers';
import type { JobFormValuesInterface } from '../../types';
import { toServiceOptions } from './helpers';
import styles from './styles.module.css';
import type { LineItemsFieldsPropsInterface } from './types';

export const LineItemsFields = (props: LineItemsFieldsPropsInterface) => {
  const { savedItems } = props;
  const form = Form.useFormInstance<JobFormValuesInterface>();
  const lineItems = Form.useWatch('lineItems', form) ?? [];
  const servicesQuery = useServicesQuery({ includeInactive: true });
  const services = useMemo(
    () => new Map((servicesQuery.data ?? []).map((service) => [service.id, service])),
    [servicesQuery.data],
  );
  const serviceOptions = toServiceOptions(
    servicesQuery.data ?? [],
    savedItems.map((item) => item.serviceId),
  );
  const totalCents = lineItems.reduce(
    (sum, item) => sum + getLineTotalCents(item, services, savedItems),
    0,
  );

  return (
    <Form.List name="lineItems">
      {(fields, { add, remove }) => (
        <Card
          title="Services"
          extra={
            <Button
              type="link"
              icon={<PlusOutlined />}
              onClick={() => add({ ...EMPTY_LINE_ITEM })}
              disabled={fields.length >= JOB_LIMITS.maxLineItems}
            >
              Add service
            </Button>
          }
        >
          <div className={styles.list}>
            {fields.map((field, index) => {
              const item = lineItems[index];
              const service = item?.serviceId ? services.get(item.serviceId) : undefined;
              const unitPriceCents = getUnitPriceCents(item?.serviceId, services, savedItems);

              return (
                <div key={field.key} className={styles.row}>
                  <Form.Item
                    className={styles.service}
                    name={[field.name, 'serviceId']}
                    label={index === 0 ? 'Service' : undefined}
                    rules={LINE_ITEM_RULES.serviceId}
                    required
                  >
                    <Select
                      showSearch
                      optionFilterProp="label"
                      options={serviceOptions}
                      loading={servicesQuery.isPending}
                      placeholder="Choose a service"
                      aria-label={`Service ${index + 1}`}
                    />
                  </Form.Item>
                  <Form.Item
                    className={styles.quantity}
                    name={[field.name, 'quantity']}
                    label={index === 0 ? 'Qty' : undefined}
                    rules={LINE_ITEM_RULES.quantity}
                    required
                  >
                    <Input inputMode="decimal" aria-label={`Quantity ${index + 1}`} />
                  </Form.Item>
                  <div className={styles.price}>
                    {index === 0 && <span className={styles.priceLabel}>Price</span>}
                    <span className={styles.priceValue}>
                      {unitPriceCents === null ? (
                        <Typography.Text type="secondary">—</Typography.Text>
                      ) : (
                        <>
                          {formatMoney(unitPriceCents)}
                          <Typography.Text type="secondary">
                            {' '}
                            / {service?.unit ?? 'unit'}
                          </Typography.Text>
                        </>
                      )}
                    </span>
                  </div>
                  <div className={styles.lineTotal}>
                    {index === 0 && <span className={styles.priceLabel}>Total</span>}
                    <strong className={styles.priceValue}>
                      {formatMoney(getLineTotalCents(item, services, savedItems))}
                    </strong>
                  </div>
                  <HoverTooltip
                    title={
                      fields.length === 1 ? 'A job needs at least one service' : 'Remove service'
                    }
                  >
                    <Button
                      type="text"
                      className={index === 0 ? styles.removeFirst : styles.remove}
                      icon={<DeleteOutlined />}
                      aria-label={`Remove service ${index + 1}`}
                      disabled={fields.length === 1}
                      onClick={() => remove(field.name)}
                    />
                  </HoverTooltip>
                </div>
              );
            })}
          </div>
          <div className={styles.summary}>
            <Typography.Text type="secondary">
              Tax is added when the job is invoiced.
            </Typography.Text>
            <span className={styles.total}>
              Job total <strong>{formatMoney(totalCents)}</strong>
            </span>
          </div>
        </Card>
      )}
    </Form.List>
  );
};
