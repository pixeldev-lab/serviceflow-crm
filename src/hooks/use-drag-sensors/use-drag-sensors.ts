import { MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';

import { MOUSE_DRAG_DISTANCE, TOUCH_DRAG_DELAY_MS, TOUCH_DRAG_TOLERANCE } from './constants';

/** Mouse and touch dragging of cards that are also links (no keyboard: cards have menus). */
export const useDragSensors = () =>
  useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: MOUSE_DRAG_DISTANCE } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: TOUCH_DRAG_DELAY_MS, tolerance: TOUCH_DRAG_TOLERANCE },
    }),
  );
