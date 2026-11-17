const toTime = (minutes: number): string =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** "09:00" + 150 minutes → "09:00–11:30". */
export const getTimeRange = (startTime: string, durationMinutes: number): string => {
  const [hours = 0, minutes = 0] = startTime.split(':').map(Number);

  return `${startTime}–${toTime(hours * 60 + minutes + durationMinutes)}`;
};
