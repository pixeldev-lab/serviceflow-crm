import type { ReactNode } from 'react';

export interface SearchOverlayPropsInterface {
  isOpen: boolean;
  /** Distance of the header from the top of the window; the bar lies over the header. */
  headerTop: number;
  /** Id of the visually hidden heading that names the dialog. */
  headingId: string;
  /** The search field; "Cancel" is added next to it. */
  field: ReactNode;
  /** Results, loading, no matches or error; nothing while there is nothing to show. */
  children?: ReactNode;
  onClose: () => void;
  /** After it has closed (by any means) and the page is reachable again. */
  onClosed: () => void;
}
