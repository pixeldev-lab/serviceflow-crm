import { JOB_STATUSES_WITH_CREW } from '@shared/constants';
import { jobInputSchema } from '@shared/schemas';
import type { FormRule } from 'antd';
import { Button, Card, DatePicker, Form, Input, Select, TimePicker } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

import { isApiRequestError, useSaveJobMutation, useServicesQuery, useTeamQuery } from '@/api';
import { SegmentedField } from '@/components';
import { DURATION_OPTIONS } from '@/constants';
import { preventEnterSubmit, showFormErrors, toFormFieldErrors, toZodFieldErrors } from '@/helpers';
import { useToast, useUnsavedChangesGuard } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { JOB_RULES, NO_CREW_VALUE, PRIORITY_SEGMENTS, TIME_FORMAT } from '../../constants';
import { getNewJobValues, toFormValues, toJobInputValues } from '../../helpers';
import type { JobFormValuesInterface } from '../../types';
import { ClientPropertyFields } from '../client-property-fields';
import { LineItemsFields } from '../line-items-fields';
import styles from './styles.module.css';
import type { JobFormContentPropsInterface } from './types';

export const JobFormContent = (props: JobFormContentPropsInterface) => {
  const { details, prefill, backLink } = props;
  const [form] = Form.useForm<JobFormValuesInterface>();
  const navigate = useNavigate();
  const toast = useToast();
  const teamQuery = useTeamQuery();
  const servicesQuery = useServicesQuery({ includeInactive: true });
  const saveMutation = useSaveJobMutation();
  const [isDirty, setIsDirty] = useState(false);
  const [savedJobId, setSavedJobId] = useState<string | null>(null);
  const jobId = details?.job.id;
  const needsCrew = details ? JOB_STATUSES_WITH_CREW.includes(details.job.status) : false;
  const initialValues = useMemo(
    () => (details ? toFormValues(details) : getNewJobValues(prefill)),
    [details, prefill],
  );
  const crewOptions = [
    ...(needsCrew ? [] : [{ value: NO_CREW_VALUE, label: 'Unassigned — schedule later' }]),
    ...(teamQuery.data?.crews ?? []).map((crew) => ({ value: crew.id, label: crew.name })),
  ];
  const crewRules: FormRule[] = needsCrew
    ? [{ required: true, message: 'A scheduled job needs a crew' }]
    : [];

  useUnsavedChangesGuard(isDirty);

  // Navigate after the guard has seen `isDirty = false`, so saving never asks to discard.
  useEffect(() => {
    if (savedJobId) {
      // Edit returns to the job with the job's own origin; a new job takes the form's origin
      // (schedule → new job → saved job → back to the schedule).
      void navigate(buildPath.jobDetails(savedJobId), {
        replace: true,
        state: jobId ? backLink.state : backLink.routeState,
      });
    }
  }, [backLink, jobId, navigate, savedJobId]);

  const handleValuesChange = (changed: Partial<JobFormValuesInterface>) => {
    setIsDirty(true);

    // Suggest a title from the first service until the user types their own.
    if (changed.lineItems && !form.isFieldTouched('title')) {
      const firstServiceId: unknown = form.getFieldValue(['lineItems', 0, 'serviceId']);
      const serviceName = servicesQuery.data?.find(
        (service) => service.id === firstServiceId,
      )?.name;

      if (serviceName) {
        form.setFieldValue('title', serviceName);
      }
    }
  };

  const handleCancel = () => {
    void navigate(backLink.path, { state: backLink.state });
  };

  const handleFinish = async () => {
    // Read every value from the store: onFinish only passes rendered fields.
    const parsed = jobInputSchema.safeParse(toJobInputValues(form.getFieldsValue(true)));

    if (!parsed.success) {
      showFormErrors(form, toZodFieldErrors<JobFormValuesInterface>(parsed.error));
      toast.error('Please fix the highlighted fields.');

      return;
    }

    try {
      const saved = await saveMutation.mutateAsync({ jobId, input: parsed.data });

      toast.success(jobId ? 'Job updated.' : `Job #${saved.job.number} created.`);
      setIsDirty(false);
      setSavedJobId(saved.job.id);
    } catch (error) {
      if (isApiRequestError(error) && error.fields.length > 0) {
        showFormErrors(form, toFormFieldErrors<JobFormValuesInterface>(error.fields));
        toast.error('Please fix the highlighted fields.');

        return;
      }

      toast.error(error);
    }
  };

  return (
    <Form<JobFormValuesInterface>
      form={form}
      layout="vertical"
      initialValues={initialValues}
      onValuesChange={handleValuesChange}
      onFinish={handleFinish}
      requiredMark="optional"
      scrollToFirstError={{ block: 'center', behavior: 'smooth', focus: true }}
      className={styles.form}
    >
      <Card title="Client">
        <ClientPropertyFields initialClientName={details?.client.name} />
      </Card>
      <LineItemsFields savedItems={details?.job.lineItems ?? []} />
      <Card title="Schedule">
        <div className={styles.grid}>
          <Form.Item name="scheduledDate" label="Date" rules={JOB_RULES.scheduledDate} required>
            <DatePicker
              className={styles.full}
              format="MMM D, YYYY"
              allowClear={false}
              onKeyDown={preventEnterSubmit}
            />
          </Form.Item>
          <Form.Item name="startTime" label="Start time" rules={JOB_RULES.startTime} required>
            <TimePicker
              className={styles.full}
              format={TIME_FORMAT}
              minuteStep={15}
              needConfirm={false}
              allowClear={false}
              onKeyDown={preventEnterSubmit}
            />
          </Form.Item>
          <Form.Item
            name="durationMinutes"
            label="Duration"
            rules={JOB_RULES.durationMinutes}
            required
          >
            <Select options={DURATION_OPTIONS} showSearch optionFilterProp="label" />
          </Form.Item>
          <Form.Item
            name="crewId"
            label="Crew"
            rules={crewRules}
            required={needsCrew}
            getValueProps={(value: string | null) => ({ value: value ?? NO_CREW_VALUE })}
            normalize={(value: string) => (value === NO_CREW_VALUE ? null : value)}
            extra={needsCrew ? undefined : 'Jobs with a crew are scheduled right away.'}
          >
            <Select options={crewOptions} loading={teamQuery.isPending} />
          </Form.Item>
        </div>
      </Card>
      <Card title="Details">
        <Form.Item name="title" label="Title" rules={JOB_RULES.title} required>
          <Input placeholder="Spring clean-up, Weekly mowing…" maxLength={80} showCount />
        </Form.Item>
        <SegmentedField name="priority" label="Priority" options={PRIORITY_SEGMENTS} />
        <Form.Item name="notes" label="Notes for the crew" rules={JOB_RULES.notes}>
          <Input.TextArea
            autoSize={{ minRows: 3, maxRows: 8 }}
            placeholder="Gate codes, pets, where to park, what to watch out for"
          />
        </Form.Item>
      </Card>
      <div className={styles.actions}>
        <Button onClick={handleCancel}>Cancel</Button>
        <Button type="primary" htmlType="submit" loading={saveMutation.isPending}>
          {jobId ? 'Save changes' : 'Create job'}
        </Button>
      </div>
    </Form>
  );
};
