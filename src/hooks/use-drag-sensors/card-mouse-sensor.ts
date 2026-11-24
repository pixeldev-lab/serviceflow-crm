import { MouseSensor } from '@dnd-kit/core';

import { CARD_MOUSE_ACTIVATORS } from './constants';
import { blockNextClick } from './helpers';
import type { MouseSensorPropsType } from './types';

/**
 * dnd-kit's mouse sensor for cards that are links. The copy of the card starts under the pointer
 * (dnd-kit leaves it behind until the next move), and the press that dragged a card never opens
 * it, also when Escape ended the drag with the button still held.
 */
export class CardMouseSensor extends MouseSensor {
  static override activators = CARD_MOUSE_ACTIVATORS;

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
        blockNextClick();
        props.onStart(coordinates);

        if (lastMove) {
          props.onMove({ x: lastMove.clientX, y: lastMove.clientY });
        }
      },
    });
  }
}
