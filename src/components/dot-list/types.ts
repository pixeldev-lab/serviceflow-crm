import type { ReactNode } from 'react';

export interface DotListPropsInterface {
  /** Each child is one fact; falsy children are left out. */
  children: ReactNode;
  /** Phones: every fact on its own line. */
  isStackedOnPhones?: boolean;
}
