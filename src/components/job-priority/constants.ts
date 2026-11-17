import { ArrowDownOutlined, ArrowUpOutlined, MinusOutlined } from '@ant-design/icons';
import type { JobPriorityType } from '@shared/types';
import type { ComponentType } from 'react';

export const PRIORITY_ICONS: Record<JobPriorityType, ComponentType> = {
  low: ArrowDownOutlined,
  medium: MinusOutlined,
  high: ArrowUpOutlined,
};
