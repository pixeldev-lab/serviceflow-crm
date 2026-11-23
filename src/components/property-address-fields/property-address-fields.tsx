import { Form, Input } from 'antd';

import { PROPERTY_RULES } from './constants';
import styles from './styles.module.css';
import type { PropertyAddressFieldsPropsInterface } from './types';

/** Label, address and area of one property. */
export const PropertyAddressFields = (props: PropertyAddressFieldsPropsInterface) => {
  const { path } = props;

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        <Form.Item
          className={styles.label}
          name={[...path, 'label']}
          label="Label"
          rules={PROPERTY_RULES.label}
          required
        >
          <Input placeholder="Home, Office, Lake house" />
        </Form.Item>
        <Form.Item
          className={styles.street}
          name={[...path, 'street']}
          label="Street address"
          rules={PROPERTY_RULES.street}
          required
        >
          <Input placeholder="1200 Live Oak Ln" autoComplete="street-address" />
        </Form.Item>
        <Form.Item
          className={styles.city}
          name={[...path, 'city']}
          label="City"
          rules={PROPERTY_RULES.city}
          required
        >
          <Input autoComplete="address-level2" />
        </Form.Item>
        <Form.Item
          className={styles.state}
          name={[...path, 'state']}
          label="State"
          rules={PROPERTY_RULES.state}
          required
        >
          <Input maxLength={2} autoComplete="address-level1" />
        </Form.Item>
        <Form.Item
          className={styles.zip}
          name={[...path, 'zip']}
          label="ZIP"
          rules={PROPERTY_RULES.zip}
          required
        >
          <Input inputMode="numeric" autoComplete="postal-code" />
        </Form.Item>
        <Form.Item
          className={styles.area}
          name={[...path, 'areaSqft']}
          label="Area"
          rules={PROPERTY_RULES.areaSqft}
          required
        >
          <Input inputMode="numeric" suffix="sq ft" placeholder="4,500" />
        </Form.Item>
      </div>
    </div>
  );
};
