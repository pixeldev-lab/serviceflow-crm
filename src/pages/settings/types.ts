export type SettingsSectionKeyType = 'company' | 'services' | 'preferences';

export interface SettingsSectionInterface {
  key: SettingsSectionKeyType;
  label: string;
  path: string;
}
