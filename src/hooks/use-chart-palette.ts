import { DARK_CHART_PALETTE, LIGHT_CHART_PALETTE } from '@/theme';

import { useThemeMode } from './use-theme-mode';

/** Series colours of the current theme; axes and text use antd tokens (`theme.useToken`). */
export const useChartPalette = () => {
  const { themeMode } = useThemeMode();

  return themeMode === 'dark' ? DARK_CHART_PALETTE : LIGHT_CHART_PALETTE;
};
