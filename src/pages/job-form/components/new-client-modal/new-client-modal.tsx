import { App, Form, Modal } from 'antd';
import { useState } from 'react';

import { ClientContactFields, PropertyAddressFields } from '@/components';
import { NEW_CLIENT_VALUES } from '@/constants';
import { useSubmitClient } from '@/hooks';
import type { ClientFormValuesInterface } from '@/types';

import { FORM_ID, PROPERTY_PATH } from './constants';
import styles from './styles.module.css';
import type { NewClientModalPropsInterface } from './types';

/**
 * A client with one property, created without leaving the job form. Mounted only while open and
 * outside the job's `Form`: a submit inside it would bubble to the job.
 */
export const NewClientModal = (props: NewClientModalPropsInterface) => {
  const { initialName, onCreated, onDirtyChange, onClose } = props;
  const [form] = Form.useForm<ClientFormValuesInterface>();
  const { modal } = App.useApp();
  const [initialValues] = useState({ ...NEW_CLIENT_VALUES, name: initialName });
  const [isDirty, setIsDirty] = useState(false);

  const { submit, isSaving } = useSubmitClient({
    form,
    onSaved: (saved) => {
      onDirtyChange(false);
      onCreated(saved);
    },
  });

  const handleValuesChange = () => {
    setIsDirty(true);
    onDirtyChange(true);
  };

  const handleDiscard = () => {
    onDirtyChange(false);
    onClose();
  };

  const handleCancel = () => {
    // The client is being created: closing now would hide the result.
    if (isSaving) {
      return;
    }

    if (!isDirty) {
      onClose();

      return;
    }

    void modal.confirm({
      title: 'Discard this client?',
      content: 'The details you entered will be lost. The job form stays as it is.',
      okText: 'Discard',
      okButtonProps: { danger: true },
      cancelText: 'Keep editing',
      onOk: handleDiscard,
    });
  };

  return (
    <Modal
      open
      title="New client"
      okText="Create client"
      okButtonProps={{ htmlType: 'submit', form: FORM_ID, loading: isSaving }}
      cancelButtonProps={{ disabled: isSaving }}
      onCancel={handleCancel}
      mask={{ closable: false }}
      width={560}
    >
      <Form<ClientFormValuesInterface>
        scrollToFirstError={{ block: 'center', behavior: 'smooth', focus: true }}
        id={FORM_ID}
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onValuesChange={handleValuesChange}
        onFinish={submit}
        requiredMark="optional"
        className={styles.form}
      >
        <ClientContactFields />
        <fieldset className={styles.property}>
          <legend className={styles.legend}>Property</legend>
          <PropertyAddressFields path={PROPERTY_PATH} />
        </fieldset>
      </Form>
    </Modal>
  );
};
