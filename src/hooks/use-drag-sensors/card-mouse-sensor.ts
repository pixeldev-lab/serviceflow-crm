import { MouseSensor } from '@dnd-kit/core';

import type { MouseSensorPropsType } from './types';

/**
 * dnd-kit's mouse sensor for cards that are links. The copy of the card starts under the pointer
 * (dnd-kit leaves it behind until the next move).
 */
export class CardMouseSensor extends MouseSensor {
  constructor(props: MouseSensorPropsType) {
    const press = new AbortController();
    let lastMove: MouseEvent | null = null;

    // Captured, so it runs before the sensor's own listener, which starts the drag.
    document.addEventListener(
      'mousemove',
      (event) => {
        lastMove = event;
      },
      { capture: true, signal: press.signal },
    );

    super({
      ...props,
      onAbort: (id) => {
        press.abort();
        props.onAbort(id);
      },
      onStart: (coordinates) => {
        press.abort();
        props.onStart(coordinates);

        if (lastMove) {
          props.onMove({ x: lastMove.clientX, y: lastMove.clientY });
        }
      },
    });
  }
}
