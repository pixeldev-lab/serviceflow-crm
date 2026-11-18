import type { ReactNode } from 'react';

import type { ThemeModeType } from '@/theme';

export interface ThemeOptionInterface {
  value: ThemeModeType;
  label: string;
  icon: ReactNode;
}
