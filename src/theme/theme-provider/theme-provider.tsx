import { ConfigProvider } from 'antd';
import { useEffect, useMemo, useState } from 'react';

import { DARK_THEME } from '../dark-theme';
import { LIGHT_THEME } from '../light-theme';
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
        theme={themeMode === 'dark' ? DARK_THEME : LIGHT_THEME}
        // Lists of options are as wide as their longest option (see global.css).
        popupMatchSelectWidth={false}
      >
        {children}
      </ConfigProvider>
    </ThemeContext>
  );
};
