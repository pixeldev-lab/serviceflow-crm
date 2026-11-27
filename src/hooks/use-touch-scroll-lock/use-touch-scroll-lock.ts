import { type RefObject, useEffect } from 'react';

import { canScrollBy, findVerticalScroller } from './helpers';

/**
 * Keeps a finger on an open sheet from scrolling the page behind it. Mobile browsers (Safari in
 * particular) scroll the page despite `overflow: hidden` on the body when a swipe starts on a part
 * that does not scroll, or goes past the end of the part that does. So only an element that can
 * still scroll in the swipe's direction (in `containerRef` or in a popup) gets the gesture.
 */
export const useTouchScrollLock = (
  containerRef: RefObject<HTMLElement | null>,
  isActive: boolean,
) => {
  useEffect(() => {
    if (!isActive) {
      return;
    }

    let lastY = 0;

    const handleTouchStart = (event: TouchEvent) => {
      lastY = event.touches[0]?.clientY ?? 0;
    };

    const handleTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];

      // Two fingers zoom the page; that stays with the browser.
      if (!touch || event.touches.length > 1 || !event.cancelable) {
        return;
      }

      const deltaY = touch.clientY - lastY;
      lastY = touch.clientY;

      const target = event.target instanceof Element ? event.target : null;
      const container = containerRef.current;
      // A popup of a field in the sheet (a long select list) lives outside it, under the body.
      const boundary = container?.contains(target) ? container : document.body;
      const scroller = findVerticalScroller(target, boundary);

      if (!canScrollBy(scroller, deltaY)) {
        event.preventDefault();
      }
    };

    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
    };
  }, [containerRef, isActive]);
};
