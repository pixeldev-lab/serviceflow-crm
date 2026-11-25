import { type RefObject, useLayoutEffect, useRef } from 'react';

import { prefersReducedMotion } from '@/helpers';

import { getLeft, slideFrom } from './helpers';
import type { PrepareSlideType } from './types';

/**
 * Slides the element to the place the next render gives it: the layout changes once, the motion
 * is only a transform. Call the returned function right before the state change. A second change
 * in the middle of the motion goes on from where the element is.
 */
export const useHorizontalSlide = (ref: RefObject<HTMLElement | null>): PrepareSlideType => {
  const fromLeftRef = useRef<number | null>(null);
  const animationRef = useRef<Animation | null>(null);

  // Runs after every render: the change that follows the call is the one to animate.
  useLayoutEffect(() => {
    const element = ref.current;
    const fromLeft = fromLeftRef.current;
    fromLeftRef.current = null;

    if (!element || fromLeft === null) {
      return;
    }

    animationRef.current?.cancel();
    animationRef.current = slideFrom(element, fromLeft);
  });

  return () => {
    if (ref.current && !prefersReducedMotion()) {
      fromLeftRef.current = getLeft(ref.current);
    }
  };
};
