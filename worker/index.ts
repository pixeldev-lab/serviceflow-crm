import { handleRequest } from './handle-request';
import { deleteExpiredRateLimits, deleteExpiredWorkspaces } from './services';

export default {
  fetch: (request, env) => handleRequest(request, env),

  async scheduled(_controller, env) {
    const deletedWorkspaces = await deleteExpiredWorkspaces(env.DB, env.PHOTOS);
    await deleteExpiredRateLimits(env.DB);

    console.log(`Cleanup: deleted ${deletedWorkspaces} expired workspace(s)`);
  },
} satisfies ExportedHandler<Env>;
