import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

import { isNewPage } from './helpers';

/**
 * Moves focus to the page heading after a navigation, so screen readers announce the new
 * page and the next Tab starts in its content. The heading needs `tabIndex={-1}`.
 * Runs on mount only: a page that stays mounted (settings tabs, filters) keeps focus.
 */
export const usePageHeadingFocus = <ElementType extends HTMLElement>() => {
  const headingRef = useRef<ElementType>(null);
  const { pathname } = useLocation();
  const mountPathnameRef = useRef(pathname);

  useEffect(() => {
    if (isNewPage(mountPathnameRef.current)) {
      // Scroll is left to ScrollRestoration (top for new pages, restored on back).
      headingRef.current?.focus({ preventScroll: true });
    }
  }, []);

  return headingRef;
};
