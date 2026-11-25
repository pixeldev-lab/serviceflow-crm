import type { ComponentType } from 'react';

export interface NavigationItemInterface {
  key: string;
  label: string;
  path: string;
  icon: ComponentType;
}

export interface AppNavigationPropsInterface {
  /** In the sidebar of a tablet or a desktop, not in the phone's drawer. */
  isSidebar?: boolean;
  isCollapsed?: boolean;
  onNavigate?: () => void;
  /** Shows the collapse / expand button (desktop only). */
  onToggleCollapse?: () => void;
}
