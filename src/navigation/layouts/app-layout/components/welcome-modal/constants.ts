import { CalendarOutlined, FileDoneOutlined, SearchOutlined } from '@ant-design/icons';
import type { ComponentType } from 'react';

import type { GettingStartedStepIdType } from '@/hooks';

/** Icons of the getting-started steps listed in the modal. */
export const STEP_ICONS: Record<GettingStartedStepIdType, ComponentType> = {
  'schedule-job': CalendarOutlined,
  'collect-payment': FileDoneOutlined,
  'review-client': SearchOutlined,
};
