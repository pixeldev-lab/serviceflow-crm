import { Grid } from 'antd';

import { getFormFactor } from './helpers';
import type { FormFactorInterface } from './types';

/**
 * Maps Ant Design breakpoints to layout form factors:
 * mobile < 768px ≤ tablet < 992px ≤ desktop.
 */
export const useFormFactor = (): FormFactorInterface => {
  const screens = Grid.useBreakpoint();
  const formFactor = getFormFactor(screens);

  return {
    formFactor,
    isMobile: formFactor === 'mobile',
    isTablet: formFactor === 'tablet',
    isDesktop: formFactor === 'desktop',
  };
};
