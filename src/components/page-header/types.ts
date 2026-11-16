import type { ReactNode } from 'react';

export interface PageHeaderPropsInterface {
  title: ReactNode;
  description?: ReactNode;
  /** Actions on the right: buttons, filters toggle, etc. */
  extra?: ReactNode;
  /** Small line above the title, e.g. a back link. */
  eyebrow?: ReactNode;
}
