import { TouchSensor, useSensor, useSensors } from '@dnd-kit/core';

import { CardMouseSensor } from './card-mouse-sensor';
import { MOUSE_SENSOR_OPTIONS, TOUCH_SENSOR_OPTIONS } from './constants';

/** Mouse and touch dragging of cards that are also links (no keyboard: cards have menus). */
export const useDragSensors = () =>
  useSensors(
    useSensor(CardMouseSensor, MOUSE_SENSOR_OPTIONS),
    useSensor(TouchSensor, TOUCH_SENSOR_OPTIONS),
  );
