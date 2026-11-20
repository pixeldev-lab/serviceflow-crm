import { handleRequest } from './handle-request';
import {
  deleteExpiredRateLimits,
  deleteExpiredWorkspaces,
  reconcilePhotoStorage,
} from './services';

export default {
  fetch: (request, env) => handleRequest(request, env),

  async scheduled(_controller, env) {
    const deletedWorkspaces = await deleteExpiredWorkspaces(env.DB, env.PHOTOS);
    await deleteExpiredRateLimits(env.DB);
    // After the expiry cleanup, so the stored total no longer counts the deleted files.
    const photos = await reconcilePhotoStorage(env.DB, env.PHOTOS);

    console.log(
      `Cleanup: deleted ${deletedWorkspaces} expired workspace(s); photos: ${photos.storedBytes} bytes stored, ${photos.deletedOrphans} orphan file(s) deleted`,
    );
  },
} satisfies ExportedHandler<Env>;
