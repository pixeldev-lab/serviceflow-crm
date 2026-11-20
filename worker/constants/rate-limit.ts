export const RATE_LIMIT_WINDOW_SECONDS = 60 * 60;

export const RATE_LIMITS = {
  /** New workspaces per IP per window. */
  workspaceCreation: 10,
  /** Data resets per workspace per window. */
  workspaceReset: 20,
  /** Photo uploads per IP per window. */
  photoUpload: 30,
} as const;
