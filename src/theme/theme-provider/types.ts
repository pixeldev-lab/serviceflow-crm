import type { ReactNode } from 'react';

export type ThemeModeType = 'light' | 'dark';

export interface ThemeContextValueInterface {
  themeMode: ThemeModeType;
  setThemeMode: (themeMode: ThemeModeType) => void;
  toggleThemeMode: () => void;
}

export interface ThemeProviderPropsInterface {
  children: ReactNode;
}
