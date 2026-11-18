export interface ScheduleDayStripPropsInterface {
  dates: string[];
  selectedDate: string;
  today: string;
  /** Jobs per date. */
  counts: Record<string, number>;
  onSelect: (date: string) => void;
}
