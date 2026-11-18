import { Card, Segmented, Typography } from 'antd';

import { useThemeMode } from '@/hooks';
import type { ThemeModeType } from '@/theme';

import { THEME_OPTIONS } from './constants';
import styles from './styles.module.css';

/** Light or dark theme; the choice is remembered in this browser (same as the header toggle). */
export const AppearanceCard = () => {
  const { themeMode, setThemeMode } = useThemeMode();

  const handleChange = (value: ThemeModeType) => {
    setThemeMode(value);
  };

  return (
    <Card title="Appearance" className={styles.card}>
      <div className={styles.body}>
        <Typography.Text type="secondary" id="theme-label">
          Theme for this browser.
        </Typography.Text>
        <Segmented<ThemeModeType>
          options={THEME_OPTIONS}
          value={themeMode}
          onChange={handleChange}
          aria-labelledby="theme-label"
        />
      </div>
    </Card>
  );
};
