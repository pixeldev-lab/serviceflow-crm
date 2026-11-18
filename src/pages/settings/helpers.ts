import { SETTINGS_SECTIONS } from './constants';
import type { SettingsSectionInterface } from './types';

/** `/settings` → company; `/settings/services` → services; an unknown section → `undefined`. */
export const findSettingsSection = (
  section: string | undefined,
): SettingsSectionInterface | undefined =>
  section
    ? SETTINGS_SECTIONS.find((item) => item.key === section && item.key !== 'company')
    : SETTINGS_SECTIONS[0];
