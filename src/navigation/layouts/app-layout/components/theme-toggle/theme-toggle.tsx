import { MoonOutlined, SunOutlined } from '@ant-design/icons';
import { Button, Tooltip } from 'antd';

import { useThemeMode } from '@/hooks';

export const ThemeToggle = () => {
  const { themeMode, toggleThemeMode } = useThemeMode();
  const label = themeMode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <Tooltip title={label}>
      <Button
        type="text"
        icon={themeMode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
        aria-label={label}
        onClick={toggleThemeMode}
      />
    </Tooltip>
  );
};
