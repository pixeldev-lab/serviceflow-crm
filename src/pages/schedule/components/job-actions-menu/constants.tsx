import { EditOutlined, SwapOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';

export const JOB_ACTION_ITEMS: MenuProps['items'] = [
  { key: 'move', label: 'Move to…', icon: <SwapOutlined /> },
  { key: 'edit', label: 'Edit job', icon: <EditOutlined /> },
];
