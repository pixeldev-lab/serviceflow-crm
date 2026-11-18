import { ROUTE_PATHS } from '@/navigation/route-paths';

import type { SettingsSectionInterface } from './types';

/** Tabs of the settings page; the first one lives at `/settings` itself. */
export const SETTINGS_SECTIONS: SettingsSectionInterface[] = [
  { key: 'company', label: 'Company', path: ROUTE_PATHS.settings },
  { key: 'services', label: 'Service catalog', path: `${ROUTE_PATHS.settings}/services` },
  { key: 'preferences', label: 'Preferences', path: `${ROUTE_PATHS.settings}/preferences` },
];
