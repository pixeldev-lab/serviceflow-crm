import { DEFAULT_CHROME_HEIGHT, MIN_BODY_HEIGHT } from './constants';

const getOuterHeight = (element: Element | null): number => {
  if (!(element instanceof HTMLElement)) {
    return 0;
  }

  const style = window.getComputedStyle(element);

  return element.offsetHeight + parseFloat(style.marginTop) + parseFloat(style.marginBottom);
};

/**
 * Body height that makes the table end at the bottom of the window, so the header and
 * pagination stay visible and only rows scroll. Uses document coordinates, so the result
 * does not change while the page itself is scrolled.
 */
export const getBodyHeight = (wrapper: HTMLElement, bottomOffset: number): number => {
  const documentTop = wrapper.getBoundingClientRect().top + window.scrollY;
  const header = wrapper.querySelector('.ant-table-header');
  const pagination = wrapper.querySelector('.ant-table-pagination');
  const chromeHeight =
    header || pagination
      ? getOuterHeight(header) + getOuterHeight(pagination)
      : DEFAULT_CHROME_HEIGHT;

  return Math.max(
    MIN_BODY_HEIGHT,
    Math.floor(window.innerHeight - documentTop - chromeHeight - bottomOffset),
  );
};
