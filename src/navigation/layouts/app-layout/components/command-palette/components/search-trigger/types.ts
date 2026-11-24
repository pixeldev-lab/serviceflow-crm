import type { Ref } from 'react';

export interface SearchTriggerPropsInterface {
  isOpen: boolean;
  onClick: () => void;
  /** Starts loading the palette before it is opened. */
  onPreload: () => void;
  buttonRef: Ref<HTMLButtonElement>;
}
