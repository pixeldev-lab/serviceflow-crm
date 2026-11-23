/**
 * The dialog brings the date picker, the select and the form, which the dashboard and the job page
 * do not need otherwise. The page prefetch (with the schedule) loads it before it is opened.
 */
export const MOVE_JOB_MODAL_LOADER = () => import('../move-job-modal');
