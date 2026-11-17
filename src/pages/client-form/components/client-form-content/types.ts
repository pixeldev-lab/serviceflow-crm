import type { ClientDetailsInterface } from '@shared/types';

export interface ClientFormContentPropsInterface {
  /** Present when editing an existing client. */
  details?: ClientDetailsInterface;
}
