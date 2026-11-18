import type { ReactNode } from 'react';

import type { IllustrationNameType } from '../illustration';

export interface EmptyStatePropsInterface {
  title: string;
  description?: ReactNode;
  /** Primary action, e.g. "New job" or "Clear filters". */
  action?: ReactNode;
  /** Drawing that matches the empty place: `search` for "no results", the section otherwise. */
  illustration: IllustrationNameType;
  isCompact?: boolean;
}
