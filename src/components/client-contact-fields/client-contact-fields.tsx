import { Form, Input } from 'antd';

import type { ClientFormValuesInterface } from '@/types';

import { SegmentedField } from '../segmented-field';
import { CLIENT_TYPE_SEGMENTS, CONTACT_RULES } from './constants';
import styles from './styles.module.css';

/** Type, name and contacts of a client; used inside a `Form` of `ClientFormValuesInterface`. */
export const ClientContactFields = () => {
  const form = Form.useFormInstance<ClientFormValuesInterface>();
  const type = Form.useWatch('type', form);

  return (
    <>
      <SegmentedField name="type" label="Client type" options={CLIENT_TYPE_SEGMENTS} />
      <div className={styles.grid}>
        <Form.Item
          name="name"
          label={type === 'commercial' ? 'Company name' : 'Full name'}
          rules={CONTACT_RULES.name}
          required
        >
          <Input
            placeholder={type === 'commercial' ? 'Riverside Office Park' : 'Emily Henderson'}
            autoComplete={type === 'commercial' ? 'organization' : 'name'}
          />
        </Form.Item>
        {type === 'commercial' && (
          <Form.Item
            name="contactName"
            label="Contact person"
            rules={CONTACT_RULES.contactName}
            required
          >
            <Input placeholder="Karen Whitfield" autoComplete="name" />
          </Form.Item>
        )}
        <Form.Item name="email" label="Email" rules={CONTACT_RULES.email} required>
          <Input type="email" autoComplete="email" />
        </Form.Item>
        <Form.Item name="phone" label="Phone" rules={CONTACT_RULES.phone} required>
          <Input type="tel" autoComplete="tel" placeholder="(512) 555-0100" />
        </Form.Item>
      </div>
    </>
  );
};
