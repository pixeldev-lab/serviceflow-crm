import { APP_NAME } from '@/constants';

import { PALETTE_OPTION_ID_PREFIX, PALETTE_SHORTCUT_KEY } from './constants';
import type { PaletteOptionInterface } from './types';

export const isPaletteShortcut = (event: KeyboardEvent): boolean =>
  (event.metaKey || event.ctrlKey) &&
  !event.altKey &&
  !event.shiftKey &&
  event.key.toLowerCase() === PALETTE_SHORTCUT_KEY;

/** The open page's name from the tab title ("Job #1181 · ServiceFlow" → "Job #1181"); '' when none. */
export const getPageLabel = (documentTitle: string): string => {
  const suffix = ` · ${APP_NAME}`;

  return documentTitle.endsWith(suffix) ? documentTitle.slice(0, -suffix.length) : '';
};

export const getOptionElementId = (option: PaletteOptionInterface): string =>
  `${PALETTE_OPTION_ID_PREFIX}${option.id}`;
