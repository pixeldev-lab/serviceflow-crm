import type { Ref } from 'react';

export interface AppHeaderPropsInterface {
  isMobile: boolean;
  /** Whether the mobile navigation drawer is open (for `aria-expanded`). */
  isMenuOpen: boolean;
  onMenuClick: () => void;
  menuButtonRef?: Ref<HTMLButtonElement>;
}
