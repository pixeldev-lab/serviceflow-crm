import { ProjectOutlined, UnorderedListOutlined } from '@ant-design/icons';

import type { JobsViewOptionInterface } from './types';

export const VIEW_OPTIONS: JobsViewOptionInterface[] = [
  { value: 'list', label: 'List', icon: <UnorderedListOutlined aria-hidden="true" /> },
  { value: 'board', label: 'Board', icon: <ProjectOutlined aria-hidden="true" /> },
];
