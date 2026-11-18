import type { ReactNode } from 'react';

export interface SectionCardPropsInterface {
  /** Unique within the page; labels the section. */
  id: string;
  /** Text or a short inline element (e.g. a crew tag with its colour). */
  title: ReactNode;
  /** Short line under the title: a period, a total. */
  description?: ReactNode;
  /** Right side of the header: a link or a period label. */
  extra?: ReactNode;
  className?: string;
  children: ReactNode;
}
