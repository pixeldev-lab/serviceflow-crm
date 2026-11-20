import type { ReactNode } from 'react';

export interface PaletteOptionInterface {
  /** Unique within the palette; part of the option's DOM id. */
  id: string;
  title: string;
  description?: string;
  icon: ReactNode;
  /** Right-aligned facts: status tag, amount. */
  extra?: ReactNode;
  /** In-app path the option opens. */
  path: string;
  /** Passes the current page as the back origin (details pages). */
  hasOrigin: boolean;
}

export interface PaletteGroupInterface {
  id: string;
  title: string;
  options: PaletteOptionInterface[];
}

export interface CommandPalettePropsInterface {
  /** Phones: the search bar overlay instead of a dialog box. */
  isCompact?: boolean;
}
