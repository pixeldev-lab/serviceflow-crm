export const PALETTE_HEADING_ID = 'command-palette-heading';
export const PALETTE_LISTBOX_ID = 'command-palette-listbox';
export const PALETTE_OPTION_ID_PREFIX = 'command-palette-option-';

export const PALETTE_WIDTH = 640;

/** Typing pause before records are searched. */
export const PALETTE_SEARCH_DELAY_MS = 200;

/** Ctrl + K (⌘ + K on Apple devices) opens and closes the palette anywhere in the app. */
export const PALETTE_SHORTCUT_KEY = 'k';
export const PALETTE_ARIA_KEYSHORTCUTS = 'Control+K Meta+K';

/** The dialog chunk; also preloaded when the trigger is hovered or focused. */
export const PALETTE_DIALOG_LOADER = () => import('./components/palette-dialog');

/** The dialog chunk is fetched when the browser is idle after start, at the latest after this. */
export const PALETTE_PRELOAD_TIMEOUT_MS = 3000;
