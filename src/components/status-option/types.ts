import type { ReactNode } from 'react';

export interface StatusOptionPropsInterface {
  /** The status tag. */
  children: ReactNode;
  /** What choosing the option asks for first, e.g. "choose a crew". */
  hint?: string | undefined;
}
