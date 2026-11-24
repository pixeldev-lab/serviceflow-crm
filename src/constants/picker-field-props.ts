/**
 * `Form.Item` props of a date or time picker in a form whose Save button waits for changes. The
 * picker calls `onChange` only when it closes: Save would still be disabled when it is tapped.
 */
export const PICKER_FIELD_PROPS = {
  trigger: 'onCalendarChange',
  validateTrigger: 'onCalendarChange',
} as const;
