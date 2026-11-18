export interface ScheduleToolbarPropsInterface {
  weekStart: string;
  weekEnd: string;
  /** Short summary next to the week, e.g. "12 jobs". */
  summary?: string;
  /** Today is already on screen, so the Today button is disabled. */
  isTodayShown: boolean;
  isFetching: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}
