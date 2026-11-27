import { type RefObject, useEffect } from 'react';

import { VISIBLE_BOTTOM_GAP_VAR } from './constants';
import { getHiddenBottom, isTyping } from './helpers';
import type { GetLayerType } from './types';

/**
 * Measures how much of a fixed full-window layer the browser's bottom bar covers and puts it into
 * `--sf-visible-bottom-gap` on that layer, so what is pinned to its bottom can rise above the bar.
 * `getLayer` finds the layer (a fixed element with `inset: 0`) from `anchorRef`, which may mount a
 * frame after `isActive` turns true (a portal). The value stays while the layer closes (no jump
 * in its animation), and an on-screen keyboard does not count as a bar.
 */
export const useVisibleBottomGap = (
  anchorRef: RefObject<HTMLElement | null>,
  getLayer: GetLayerType,
  isActive: boolean,
) => {
  useEffect(() => {
    const viewport = window.visualViewport;

    if (!isActive || !viewport) {
      return;
    }

    const update = () => {
      const anchor = anchorRef.current;
      const layer = anchor ? getLayer(anchor) : null;

      if (!layer || isTyping(document.activeElement)) {
        return;
      }

      layer.style.setProperty(
        VISIBLE_BOTTOM_GAP_VAR,
        `${getHiddenBottom(layer.getBoundingClientRect().bottom, viewport)}px`,
      );
    };

    update();
    const frame = requestAnimationFrame(update);
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);

    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, [anchorRef, getLayer, isActive]);
};
