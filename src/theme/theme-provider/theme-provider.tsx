import { ConfigProvider } from 'antd';
import { useEffect, useMemo, useState } from 'react';

import { useCanHover } from '@/hooks';

import { DARK_THEME } from '../dark-theme';
import { LIGHT_THEME } from '../light-theme';
import { toTouchTheme } from '../touch-theme';
import { ThemeContext } from './constants';
import { applyDocumentThemeMode, getInitialThemeMode, storeThemeMode } from './helpers';
import type {
  ThemeContextValueInterface,
  ThemeModeType,
  ThemeProviderPropsInterface,
} from './types';

export const ThemeProvider = (props: ThemeProviderPropsInterface) => {
  const { children } = props;
  const [themeMode, setThemeModeState] = useState<ThemeModeType>(getInitialThemeMode);
  const canHover = useCanHover();
  const antdTheme = useMemo(() => {
    const config = themeMode === 'dark' ? DARK_THEME : LIGHT_THEME;

    return canHover ? config : toTouchTheme(config);
  }, [themeMode, canHover]);

  useEffect(() => {
    applyDocumentThemeMode(themeMode);
  }, [themeMode]);

  const contextValue = useMemo<ThemeContextValueInterface>(() => {
    const setThemeMode = (nextThemeMode: ThemeModeType) => {
      storeThemeMode(nextThemeMode);
      setThemeModeState(nextThemeMode);
    };

    return {
      themeMode,
      setThemeMode,
      toggleThemeMode: () => {
        setThemeMode(themeMode === 'dark' ? 'light' : 'dark');
      },
    };
  }, [themeMode]);

  return (
    <ThemeContext value={contextValue}>
      <ConfigProvider
        theme={antdTheme}
        // Lists of options are as wide as their longest option (see global.css).
        popupMatchSelectWidth={false}
      >
        {children}
      </ConfigProvider>
    </ThemeContext>
  );
};
