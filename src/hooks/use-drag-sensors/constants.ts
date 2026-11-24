import type { MouseSensorActivatorsType } from './types';

/** A click that moves less than this stays a click (opens the job). */
const MOUSE_DRAG_DISTANCE = 3;

/** Touch needs a long press, so a swipe still scrolls. */
const TOUCH_DRAG_DELAY_MS = 250;
const TOUCH_DRAG_TOLERANCE = 8;

// Constant objects: options made during a render give every card new listeners each time.
export const MOUSE_SENSOR_OPTIONS = {
  activationConstraint: { distance: MOUSE_DRAG_DISTANCE },
};

export const TOUCH_SENSOR_OPTIONS = {
  activationConstraint: { delay: TOUCH_DRAG_DELAY_MS, tolerance: TOUCH_DRAG_TOLERANCE },
};

// Other buttons open a menu or a new tab, and so does Ctrl with the main one.
export const CARD_MOUSE_ACTIVATORS: MouseSensorActivatorsType = [
  {
    eventName: 'onMouseDown',
    handler: ({ nativeEvent }) => nativeEvent.button === 0 && !nativeEvent.ctrlKey,
  },
];
