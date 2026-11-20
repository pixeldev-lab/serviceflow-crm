import type { Ref } from 'react';

export interface SearchTriggerPropsInterface {
  /** "⌘K" or "Ctrl K", shown in the tooltip. */
  shortcutLabel: string;
  isOpen: boolean;
  onClick: () => void;
  /** Starts loading the palette before it is opened. */
  onPreload: () => void;
  buttonRef: Ref<HTMLButtonElement>;
}
