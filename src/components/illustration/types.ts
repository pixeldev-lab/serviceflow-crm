import type { ComponentType } from 'react';

export type IllustrationNameType =
  | 'jobs'
  | 'clients'
  | 'invoices'
  | 'schedule'
  | 'search'
  | 'chart'
  | 'checklist'
  | 'photos'
  | 'team'
  | 'services'
  | 'not-found'
  | 'welcome';

/** `large` for page-level empty states, `compact` for cards, `hero` fills its container. */
export type IllustrationSizeType = 'large' | 'compact' | 'hero';

export interface IllustrationDefinitionInterface {
  Drawing: ComponentType;
  viewBox: string;
}

export interface IllustrationPropsInterface {
  name: IllustrationNameType;
  size?: IllustrationSizeType;
}
