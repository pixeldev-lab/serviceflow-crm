import { Grid } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { getFormFactor } from './helpers';
import type { FormFactorInterface, FormFactorType } from './types';

/**
 * Maps Ant Design breakpoints to layout form factors:
 * mobile < 768px ≤ tablet < 992px ≤ desktop.
 *
 * While the print dialog is open the browser matches media queries against the paper width,
 * which would collapse the sidebar and expand it again after printing. The form factor seen
 * on screen is kept until printing ends; print styles handle the paper layout.
 */
export const useFormFactor = (): FormFactorInterface => {
  const screens = Grid.useBreakpoint();
  const screenFormFactor = getFormFactor(screens);
  const lastScreenFormFactor = useRef(screenFormFactor);
  const [printFormFactor, setPrintFormFactor] = useState<FormFactorType | null>(null);

  useEffect(() => {
    if (printFormFactor === null) {
      lastScreenFormFactor.current = screenFormFactor;
    }
  }, [printFormFactor, screenFormFactor]);

  useEffect(() => {
    let frame = 0;

    const handleBeforePrint = () => {
      cancelAnimationFrame(frame);
      setPrintFormFactor(lastScreenFormFactor.current);
    };
    // The screen media queries may report back after `afterprint`; release on the next frame.
    const handleAfterPrint = () => {
      frame = requestAnimationFrame(() => {
        setPrintFormFactor(null);
      });
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  const formFactor = printFormFactor ?? screenFormFactor;

  return {
    formFactor,
    isMobile: formFactor === 'mobile',
    isTablet: formFactor === 'tablet',
    isDesktop: formFactor === 'desktop',
  };
};
