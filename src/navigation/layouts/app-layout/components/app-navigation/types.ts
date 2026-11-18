import type { ComponentType } from 'react';

export interface NavigationItemInterface {
  key: string;
  label: string;
  path: string;
  icon: ComponentType;
}

export interface AppNavigationPropsInterface {
  isCollapsed?: boolean;
  onNavigate?: () => void;
  /** Shows the collapse / expand button (desktop only). */
  onToggleCollapse?: () => void;
}
