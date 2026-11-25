import type { JobPhotoGroupType } from '@shared/types';

/** Bytes instead of a Blob: Safari cannot keep Blobs in IndexedDB in every mode. */
export interface StoredImageInterface {
  type: string;
  bytes: ArrayBuffer;
}

export interface StoredPhotoInterface {
  id: string;
  /** Workspace and its start: a reset workspace keeps its id but not its photos. */
  workspaceKey: string;
  jobId: string;
  group: JobPhotoGroupType;
  photo: StoredImageInterface;
  thumb: StoredImageInterface;
}

export type WorkspaceCheckType = () => boolean;

export interface NewPhotoInterface {
  workspaceKey: string;
  jobId: string;
  group: JobPhotoGroupType;
  photo: Blob;
  thumb: Blob;
  /** Added photos the group has room for (its demo photos take room too). */
  groupLimit: number;
  /** Added photos the whole workspace can hold. */
  workspaceLimit: number;
  /** Asked in the writing transaction: a photo prepared while the data was reset is not kept. */
  isWorkspaceCurrent: WorkspaceCheckType;
}

export type PhotoStoreErrorType =
  'unavailable' | 'quota' | 'group_full' | 'workspace_full' | 'workspace_changed';

export type StoreActionType<ResultType> = (
  store: IDBObjectStore,
  transaction: IDBTransaction,
) => Promise<ResultType>;
