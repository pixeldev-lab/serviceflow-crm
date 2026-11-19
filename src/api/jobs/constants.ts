export const INFINITE_PAGE_SIZE = 20;

/** Moves share a key, so a settled move does not refetch while another is still running. */
export const MOVE_JOB_MUTATION_KEY = ['jobs', 'move'] as const;

/** Status changes share a key, so a page can wait for the change of one job to be saved. */
export const CHANGE_JOB_STATUS_MUTATION_KEY = ['jobs', 'status'] as const;
