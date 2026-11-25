/** A workspace (the visitor's copy of the demo) lives this long after its creation or last reset. */
export const WORKSPACE_TTL_HOURS = 24;

/**
 * The workspace the page was opened with. A tab left open while another one started a new workspace
 * shares its cookie; the Worker refuses its requests instead of changing the other copy.
 */
export const WORKSPACE_ID_HEADER = 'X-Workspace-Id';
