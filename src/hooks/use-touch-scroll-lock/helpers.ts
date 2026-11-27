const SCROLLING_OVERFLOW = new Set(['auto', 'scroll']);

/** The nearest element between `target` and `boundary` that scrolls vertically, if any. */
export const findVerticalScroller = (target: Element | null, boundary: Element) => {
  let element = target;

  while (element && element !== boundary.parentElement) {
    if (
      element instanceof HTMLElement &&
      element.scrollHeight > element.clientHeight &&
      SCROLLING_OVERFLOW.has(getComputedStyle(element).overflowY)
    ) {
      return element;
    }

    element = element.parentElement;
  }

  return null;
};

/**
 * Whether a finger moving by `deltaY` (down is positive) would scroll `scroller` itself. At its top
 * or bottom edge the browser hands the gesture on to the page, so such a move is stopped.
 */
export const canScrollBy = (scroller: HTMLElement | null, deltaY: number) => {
  if (!scroller || deltaY === 0) {
    return false;
  }

  if (deltaY > 0) {
    return scroller.scrollTop > 0;
  }

  return scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1;
};
