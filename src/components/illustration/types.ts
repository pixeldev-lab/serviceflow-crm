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
  | 'not-found';

/** `large` for page-level empty states, `compact` for cards. */
export type IllustrationSizeType = 'large' | 'compact';

export interface IllustrationDefinitionInterface {
  Drawing: ComponentType;
  viewBox: string;
}

export interface IllustrationPropsInterface {
  name: IllustrationNameType;
  size?: IllustrationSizeType;
}
