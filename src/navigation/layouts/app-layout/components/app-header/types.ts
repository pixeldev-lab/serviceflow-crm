import type { Ref } from 'react';

export interface AppHeaderPropsInterface {
  isMobile: boolean;
  /** Desktop only: the demo notice fits into the header; smaller screens have the banner. */
  hasDemoNotice: boolean;
  /** Whether the mobile navigation drawer is open (for `aria-expanded`). */
  isMenuOpen: boolean;
  onMenuClick: () => void;
  onReset: () => void;
  menuButtonRef?: Ref<HTMLButtonElement>;
}
