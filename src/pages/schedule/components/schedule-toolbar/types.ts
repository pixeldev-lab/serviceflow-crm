export interface ScheduleToolbarPropsInterface {
  weekStart: string;
  weekEnd: string;
  /** Short summary next to the week, e.g. "12 jobs". */
  summary?: string;
  /** Jobs of the week without a crew; the counter next to the summary is hidden at 0. */
  unassignedCount: number;
  /** Today is already on screen, so the Today button is disabled. */
  isTodayShown: boolean;
  isFetching: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onShowUnassigned: () => void;
}
