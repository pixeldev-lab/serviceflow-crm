import type { ReactNode } from 'react';

import type { JobsViewType } from '../../types';

export interface JobsViewSwitchPropsInterface {
  value: JobsViewType;
  onChange: (view: JobsViewType) => void;
}

export interface JobsViewOptionInterface {
  value: JobsViewType;
  label: string;
  icon: ReactNode;
}
