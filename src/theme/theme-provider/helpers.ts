import { THEME_STORAGE_KEY } from './constants';
import type { ThemeModeType } from './types';

const isThemeMode = (value: unknown): value is ThemeModeType =>
  value === 'light' || value === 'dark';

const getSystemThemeMode = (): ThemeModeType =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export const getInitialThemeMode = (): ThemeModeType => {
  try {
    const storedValue = window.localStorage.getItem(THEME_STORAGE_KEY);

    if (isThemeMode(storedValue)) {
      return storedValue;
    }
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); fall back to the system theme.
  }

  return getSystemThemeMode();
};

export const storeThemeMode = (themeMode: ThemeModeType): void => {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
  } catch {
    // The choice still applies for the current session.
  }
};

export const applyDocumentThemeMode = (themeMode: ThemeModeType): void => {
  document.documentElement.dataset.theme = themeMode;
};
