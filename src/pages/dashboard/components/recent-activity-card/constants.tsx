import {
  CheckCircleOutlined,
  DeleteOutlined,
  DollarOutlined,
  FileAddOutlined,
  PlusOutlined,
  ScheduleOutlined,
  SendOutlined,
  UndoOutlined,
  UserAddOutlined,
} from '@ant-design/icons';

import type { ActivityAppearanceMapType } from './types';

export const ACTIVITY_APPEARANCE: ActivityAppearanceMapType = {
  job_created: { icon: <PlusOutlined />, tone: 'neutral' },
  job_status_changed: { icon: <CheckCircleOutlined />, tone: 'info' },
  job_rescheduled: { icon: <ScheduleOutlined />, tone: 'info' },
  invoice_created: { icon: <FileAddOutlined />, tone: 'neutral' },
  invoice_sent: { icon: <SendOutlined />, tone: 'info' },
  invoice_paid: { icon: <DollarOutlined />, tone: 'success' },
  invoice_payment_undone: { icon: <UndoOutlined />, tone: 'neutral' },
  invoice_deleted: { icon: <DeleteOutlined />, tone: 'neutral' },
  client_created: { icon: <UserAddOutlined />, tone: 'neutral' },
};

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Upper bound in seconds → unit and its size; older events show a date. */
export const RELATIVE_TIME_STEPS = [
  { limit: HOUR, unit: 'minute', seconds: MINUTE },
  { limit: DAY, unit: 'hour', seconds: HOUR },
  { limit: 7 * DAY, unit: 'day', seconds: DAY },
] as const;

export const NOW_REFRESH_MS = 60_000;
