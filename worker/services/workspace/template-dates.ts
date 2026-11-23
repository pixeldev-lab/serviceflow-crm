/**
 * Template dates → SQL that turns them into real dates when a workspace is cloned
 * (?2 = today's date, YYYY-MM-DD, UTC).
 *
 * `*_day` columns count working days from today: 0 is today, -1 the working day before it, 1 the
 * next one. `*_minute` columns are `working day * 1440 + minute of the day`. So the demo has no
 * work on weekends, whatever weekday a workspace is created on; the only exception is today itself
 * (offset 0), which keeps its jobs when it is a Saturday or Sunday.
 */
const MINUTES_PER_DAY = 1440;

/** Added before `/` and `%` (and taken off after), because SQLite rounds them towards zero. */
const POSITIVE_WEEKS = 1000;
const POSITIVE_DAYS = 10_000;

/** 0 = Monday … 6 = Sunday. */
const TODAY_WEEKDAY_SQL = "((CAST(strftime('%w', ?2) AS INTEGER) + 6) % 7)";

/** Calendar days between today and the working day `daySql`. */
const toCalendarDaysSql = (daySql: string): string => {
  // Seen from a weekend, the previous working day is Friday and the next one is Monday.
  const startSql = `MIN(${TODAY_WEEKDAY_SQL}, CASE WHEN ${daySql} > 0 THEN 4 ELSE 5 END)`;
  const workingDaysSql = `(${startSql} + ${daySql} + ${POSITIVE_WEEKS * 5})`;

  return `(CASE WHEN ${daySql} = 0 THEN 0 ELSE
    (${workingDaysSql} / 5 - ${POSITIVE_WEEKS}) * 7 + ${workingDaysSql} % 5 - ${TODAY_WEEKDAY_SQL}
  END)`;
};

/** Date of a `*_day` column. */
export const templateDateSql = (dayColumn: string): string =>
  `date(?2, ${toCalendarDaysSql(dayColumn)} || ' days')`;

/** Datetime of a `*_minute` column; NULL stays NULL. */
export const templateDateTimeSql = (minuteColumn: string): string => {
  const positiveMinutesSql = `(${minuteColumn} + ${POSITIVE_DAYS * MINUTES_PER_DAY})`;
  const daySql = `(${positiveMinutesSql} / ${MINUTES_PER_DAY} - ${POSITIVE_DAYS})`;

  return `strftime('%Y-%m-%dT%H:%M:%SZ', ?2, ${toCalendarDaysSql(daySql)} || ' days',
    (${positiveMinutesSql} % ${MINUTES_PER_DAY}) || ' minutes')`;
};
