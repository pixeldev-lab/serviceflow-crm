const UTC = 'UTC';

export const WEEKDAY_FORMAT = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: UTC });

export const DAY_NUMBER_FORMAT = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  timeZone: UTC,
});

export const MONTH_DAY_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: UTC,
});

export const DAY_LABEL_FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: UTC,
});

export const SHORT_DAY_FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: UTC,
});
