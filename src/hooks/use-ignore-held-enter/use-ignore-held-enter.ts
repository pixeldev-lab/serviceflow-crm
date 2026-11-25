import { useEffect } from 'react';

import { ignoreHeldEnter } from './helpers';

/**
 * One press of Enter activates one control. Held down, the key repeats on whatever has the focus
 * by then: a button that opens a confirm also pressed the confirm's button, again and again while
 * it closed, and a status menu chose its first item.
 */
export const useIgnoreHeldEnter = () => {
  useEffect(() => {
    // Capture on `window`: before React and before dialogs and menus see the key.
    window.addEventListener('keydown', ignoreHeldEnter, true);

    return () => {
      window.removeEventListener('keydown', ignoreHeldEnter, true);
    };
  }, []);
};
