import type { Ref } from 'react';

export interface SearchTriggerPropsInterface {
  /** Phones: an icon button. */
  isCompact?: boolean;
  /** "⌘K" or "Ctrl K". */
  shortcutLabel: string;
  isOpen: boolean;
  onClick: () => void;
  /** Starts loading the palette before it is opened. */
  onPreload: () => void;
  buttonRef: Ref<HTMLButtonElement>;
}
