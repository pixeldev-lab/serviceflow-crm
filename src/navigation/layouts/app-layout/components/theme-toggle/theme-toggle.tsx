import { MoonOutlined, SunOutlined } from '@ant-design/icons';
import { Button } from 'antd';

import { HoverTooltip } from '@/components';
import { useThemeMode } from '@/hooks';

export const ThemeToggle = () => {
  const { themeMode, toggleThemeMode } = useThemeMode();
  const label = themeMode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <HoverTooltip title={label}>
      <Button
        type="text"
        icon={themeMode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
        aria-label={label}
        onClick={toggleThemeMode}
      />
    </HoverTooltip>
  );
};
