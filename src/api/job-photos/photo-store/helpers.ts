import { DATABASE_NAME, DATABASE_VERSION, INDEXES, STORE_NAME } from './constants';
import { toPhotoStoreError } from './photo-store-error';
import type { StoreActionType, StoredImageInterface } from './types';

export const toPromise = <ResultType>(request: IDBRequest<ResultType>): Promise<ResultType> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const openDatabase = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      // Keys grow with every photo, so an index lists photos in the order they were added.
      const store = request.result.createObjectStore(STORE_NAME, { autoIncrement: true });

      store.createIndex(INDEXES.id, 'id', { unique: true });
      store.createIndex(INDEXES.workspace, 'workspaceKey');
      store.createIndex(INDEXES.job, ['workspaceKey', 'jobId']);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

/** Runs the action in one transaction and resolves once it is written. */
export const runInStore = async <ResultType>(
  mode: IDBTransactionMode,
  action: StoreActionType<ResultType>,
): Promise<ResultType> => {
  let database: IDBDatabase | null = null;

  try {
    database = await openDatabase();

    const transaction = database.transaction(STORE_NAME, mode);
    const isWritten = new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);
    });
    // Handled below; an action that fails first must not leave an unhandled rejection.
    isWritten.catch(() => undefined);

    const result = await action(transaction.objectStore(STORE_NAME), transaction);

    await isWritten;

    return result;
  } catch (error) {
    throw toPhotoStoreError(error);
  } finally {
    database?.close();
  }
};

export const toStoredImage = async (blob: Blob): Promise<StoredImageInterface> => ({
  type: blob.type,
  bytes: await blob.arrayBuffer(),
});
