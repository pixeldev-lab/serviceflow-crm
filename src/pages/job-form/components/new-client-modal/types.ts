import type { ClientDetailsInterface } from '@shared/types';

export type NewClientHandlerType = (created: ClientDetailsInterface) => void;

export type DirtyChangeHandlerType = (isDirty: boolean) => void;

export interface NewClientModalPropsInterface {
  /** What the user was searching for; becomes the name. */
  initialName: string;
  onCreated: NewClientHandlerType;
  /** The job form asks before leaving: the router allows one blocker at a time. */
  onDirtyChange: DirtyChangeHandlerType;
  onClose: () => void;
}
