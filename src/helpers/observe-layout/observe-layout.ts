import type { LayoutChangeHandlerType, StopObservingType } from './types';

/**
 * Calls back at once and then whenever the layout around the element may have moved it: its own
 * size, the window, or any ancestor. All ancestors are needed: content above that gets smaller
 * changes the block that holds both, but not `body`, which is never below the window height.
 * Started in a layout effect, the first call comes before the element is painted; the first
 * `ResizeObserver` callback would come after it.
 */
export const observeLayout = (
  element: HTMLElement,
  onChange: LayoutChangeHandlerType,
): StopObservingType => {
  const resizeObserver = new ResizeObserver(onChange);

  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    resizeObserver.observe(node);
  }

  window.addEventListener('resize', onChange);
  onChange();

  return () => {
    resizeObserver.disconnect();
    window.removeEventListener('resize', onChange);
  };
};
