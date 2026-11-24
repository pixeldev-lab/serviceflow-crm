import { serviceInputSchema } from '@shared/schemas';
import { App, Form, Input, Modal, Select, Switch } from 'antd';
import { useState } from 'react';

import { isApiRequestError, useSaveServiceMutation } from '@/api';
import { DURATION_OPTIONS } from '@/constants';
import { showFormErrors, toFormFieldErrors, toZodFieldErrors } from '@/helpers';
import { useFormChanges, useToast, useUnsavedChangesGuard } from '@/hooks';

import { ServiceCover } from '../service-cover';
import { CATEGORY_OPTIONS, SERVICE_FIELD_PATHS, SERVICE_RULES } from './constants';
import { toFormValues, toServiceInput } from './helpers';
import styles from './styles.module.css';
import type { ServiceFormModalPropsInterface, ServiceFormValuesInterface } from './types';

/** Add or edit a catalog service. Mounted only while open, so values start fresh each time. */
export const ServiceFormModal = (props: ServiceFormModalPropsInterface) => {
  const { service, onClose } = props;
  const [form] = Form.useForm<ServiceFormValuesInterface>();
  const { modal } = App.useApp();
  const toast = useToast();
  const saveMutation = useSaveServiceMutation();
  const [initialValues] = useState(() => toFormValues(service));
  const [isTouched, setIsTouched] = useState(false);
  const hasChanges = useFormChanges({
    form,
    savedValues: service ? initialValues : undefined,
    schema: serviceInputSchema,
    toInput: toServiceInput,
  });
  const isDirty = service ? hasChanges : isTouched;
  const formId = service ? `service-form-${service.id}` : 'service-form-new';

  useUnsavedChangesGuard(isDirty);

  const handleValuesChange = () => {
    setIsTouched(true);
  };

  const handleCancel = () => {
    if (!isDirty) {
      onClose();

      return;
    }

    void modal.confirm({
      title: 'Discard changes?',
      content: 'Your changes to this service will be lost.',
      okText: 'Discard',
      okButtonProps: { danger: true },
      cancelText: 'Keep editing',
      onOk: onClose,
    });
  };

  const handleFinish = async () => {
    const parsed = serviceInputSchema.safeParse(toServiceInput(form.getFieldsValue(true)));

    if (!parsed.success) {
      showFormErrors(
        form,
        toZodFieldErrors<ServiceFormValuesInterface>(parsed.error, SERVICE_FIELD_PATHS),
      );
      toast.error('Please fix the highlighted fields.');

      return;
    }

    try {
      await saveMutation.mutateAsync({ serviceId: service?.id, input: parsed.data });
      toast.success(service ? 'Service updated.' : 'Service added.');
      onClose();
    } catch (error) {
      if (isApiRequestError(error) && error.fields.length > 0) {
        showFormErrors(
          form,
          toFormFieldErrors<ServiceFormValuesInterface>(error.fields, SERVICE_FIELD_PATHS),
        );
        toast.error('Please fix the highlighted fields.');

        return;
      }

      toast.error(error);
    }
  };

  return (
    <Modal
      open
      title={service ? 'Edit service' : 'Add service'}
      okText={service ? 'Save changes' : 'Add service'}
      okButtonProps={{
        htmlType: 'submit',
        form: formId,
        loading: saveMutation.isPending,
        disabled: service !== null && !hasChanges,
      }}
      onCancel={handleCancel}
      mask={{ closable: false }}
      width={560}
      className={styles.modal}
    >
      <Form<ServiceFormValuesInterface>
        scrollToFirstError={{ block: 'center', behavior: 'smooth', focus: true }}
        id={formId}
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onValuesChange={handleValuesChange}
        onFinish={handleFinish}
        requiredMark="optional"
        className={styles.form}
      >
        {service?.image && (
          <div className={styles.cover}>
            <ServiceCover image={service.image} size="banner" />
          </div>
        )}
        <Form.Item name="name" label="Name" rules={SERVICE_RULES.name} required>
          <Input placeholder="Lawn Mowing & Edging" />
        </Form.Item>
        <Form.Item name="category" label="Category" rules={SERVICE_RULES.category} required>
          <Select options={CATEGORY_OPTIONS} placeholder="Choose a category" />
        </Form.Item>
        <div className={styles.grid}>
          <Form.Item name="unitPrice" label="Price" rules={SERVICE_RULES.unitPrice} required>
            <Input inputMode="decimal" prefix="$" placeholder="65.00" />
          </Form.Item>
          <Form.Item
            name="unit"
            label="Per unit"
            rules={SERVICE_RULES.unit}
            required
            extra="e.g. visit, tree, 100 sq ft"
          >
            <Input placeholder="visit" />
          </Form.Item>
        </div>
        <Form.Item
          name="durationMinutes"
          label="Typical duration"
          rules={SERVICE_RULES.durationMinutes}
          required
          extra="For the first unit; each extra unit adds less. Used to estimate jobs."
        >
          <Select options={DURATION_OPTIONS} showSearch optionFilterProp="label" />
        </Form.Item>
        <Form.Item name="description" label="Description" rules={SERVICE_RULES.description}>
          <Input.TextArea autoSize={{ minRows: 2, maxRows: 5 }} showCount maxLength={300} />
        </Form.Item>
        <Form.Item
          name="isActive"
          label="Offered in new jobs"
          valuePropName="checked"
          extra="Turn off to hide the service from the job form. Jobs that already use it keep it."
          className={styles.switchItem}
        >
          <Switch />
        </Form.Item>
      </Form>
    </Modal>
  );
};
