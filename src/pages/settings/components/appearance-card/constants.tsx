import { MoonOutlined, SunOutlined } from '@ant-design/icons';

import type { ThemeOptionInterface } from './types';

export const THEME_OPTIONS: ThemeOptionInterface[] = [
  { value: 'light', label: 'Light', icon: <SunOutlined /> },
  { value: 'dark', label: 'Dark', icon: <MoonOutlined /> },
];
