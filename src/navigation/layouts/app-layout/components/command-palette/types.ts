import type { ReactNode } from 'react';

export interface PaletteNavigateActionInterface {
  type: 'navigate';
  path: string;
  /** Passes the current page as the back origin (details and form pages). */
  hasOrigin: boolean;
}

export interface PaletteToggleThemeActionInterface {
  type: 'toggle-theme';
}

export type PaletteActionType = PaletteNavigateActionInterface | PaletteToggleThemeActionInterface;

export interface PaletteOptionInterface {
  /** Unique within the palette; part of the option's DOM id. */
  id: string;
  title: string;
  description?: string;
  icon: ReactNode;
  /** Right-aligned facts: status tag, amount. */
  extra?: ReactNode;
  /** Extra words a command is found by ("create", "dark"). */
  keywords?: string;
  action: PaletteActionType;
}

export interface PaletteGroupInterface {
  id: string;
  title: string;
  options: PaletteOptionInterface[];
}

export interface CommandPalettePropsInterface {
  /** Phones: an icon trigger and a full-screen palette. */
  isCompact?: boolean;
}
