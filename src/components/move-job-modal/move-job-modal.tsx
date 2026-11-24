import { jobScheduleInputSchema } from '@shared/schemas';
import { DatePicker, Form, Modal, Select, Typography } from 'antd';

import { PICKER_FIELD_PROPS } from '@/constants';
import { getTimeRange, preventEnterSubmit, showFormErrors, toZodFieldErrors } from '@/helpers';

import { MOVE_JOB_CREW_RULE, MOVE_JOB_DATE_RULE, MOVE_JOB_FORM_ID } from './constants';
import { getCrewOptions, getInitialValues, isUnchanged, toScheduleInput } from './helpers';
import styles from './styles.module.css';
import type { MoveJobFormValuesInterface, MoveJobModalPropsInterface } from './types';

/**
 * "Move to…": another day and crew for a job; the start time is kept. Also schedules a new job
 * (`isScheduling`). Mounted only while open.
 */
export const MoveJobModal = (props: MoveJobModalPropsInterface) => {
  const { job, crews, isScheduling = false, onMove, onClose } = props;
  const [form] = Form.useForm<MoveJobFormValuesInterface>();
  const initialValues = getInitialValues(job, isScheduling);
  const values = Form.useWatch([], form) ?? initialValues;
  const crewOptions = getCrewOptions(crews, job.status, isScheduling);
  const willBeScheduled =
    !isScheduling && job.status === 'new' && values.crewId !== initialValues.crewId;

  const handleSubmit = async () => {
    // Read every value from the store: onFinish only passes rendered fields.
    const parsed = jobScheduleInputSchema.safeParse(toScheduleInput(form.getFieldsValue(true)));

    if (!parsed.success) {
      showFormErrors(form, toZodFieldErrors<MoveJobFormValuesInterface>(parsed.error));

      return;
    }

    const isStarted = await onMove({
      job,
      scheduledDate: parsed.data.scheduledDate,
      crew: crews.find((crew) => crew.id === parsed.data.crewId) ?? null,
    });

    // Declining an overlap keeps the dialog, so another day or crew can be picked.
    if (isStarted) {
      onClose();
    }
  };

  return (
    <Modal
      open
      title={`${isScheduling ? 'Schedule' : 'Move'} job #${job.number}`}
      okText={isScheduling ? 'Schedule' : 'Move'}
      okButtonProps={{
        htmlType: 'submit',
        form: MOVE_JOB_FORM_ID,
        disabled: !isScheduling && isUnchanged(values, initialValues),
      }}
      onCancel={onClose}
      width={420}
    >
      <div className={styles.summary}>
        <Typography.Text strong ellipsis>
          {job.clientName} · {job.title}
        </Typography.Text>
        <Typography.Text type="secondary">
          {getTimeRange(job.startTime, job.durationMinutes)} · the start time is kept
        </Typography.Text>
      </div>
      <Form<MoveJobFormValuesInterface>
        scrollToFirstError={{ block: 'center', behavior: 'smooth', focus: true }}
        id={MOVE_JOB_FORM_ID}
        form={form}
        layout="vertical"
        requiredMark="optional"
        initialValues={initialValues}
        onFinish={handleSubmit}
        className={styles.form}
      >
        <Form.Item
          {...PICKER_FIELD_PROPS}
          name="scheduledDate"
          label="Date"
          rules={[MOVE_JOB_DATE_RULE]}
          required
        >
          <DatePicker
            className={styles.picker}
            format="MMM D, YYYY"
            allowClear={false}
            onKeyDown={preventEnterSubmit}
          />
        </Form.Item>
        <Form.Item
          name="crewId"
          label="Crew"
          rules={[MOVE_JOB_CREW_RULE]}
          required
          extra={willBeScheduled ? 'The job will be scheduled for this crew.' : undefined}
        >
          <Select options={crewOptions} placeholder="Choose a crew" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
