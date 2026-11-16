import { createContext } from 'react';

import type { ThemeContextValueInterface } from './types';

/** Keep in sync with the inline script in index.html. */
export const THEME_STORAGE_KEY = 'serviceflow:theme';

export const ThemeContext = createContext<ThemeContextValueInterface | null>(null);
