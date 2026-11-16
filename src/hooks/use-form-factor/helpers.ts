import type { Grid } from 'antd';

import type { FormFactorType } from './types';

type ScreensType = ReturnType<typeof Grid.useBreakpoint>;

export const getFormFactor = (screens: ScreensType): FormFactorType => {
  if (screens.lg) {
    return 'desktop';
  }

  if (screens.md) {
    return 'tablet';
  }

  return 'mobile';
};
