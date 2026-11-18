import type { ClientDetailsInterface } from '@shared/types';

import type { BackLinkInterface } from '@/hooks';

export interface ClientFormContentPropsInterface {
  /** Present when editing an existing client. */
  details?: ClientDetailsInterface;
  /** Where Cancel returns; after a save the client details keep the same origin. */
  backLink: BackLinkInterface;
}
