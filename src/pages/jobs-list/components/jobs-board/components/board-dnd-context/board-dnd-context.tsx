import { DndContext, pointerWithin } from '@dnd-kit/core';
import { useReducer } from 'react';

import { useDragSensors } from '@/hooks';

import { DRAG_INSTRUCTIONS } from '../../constants';
import { DRAG_ANNOUNCEMENTS } from '../../helpers';
import { DragTargetObserver } from './components';
import type { BoardDndContextPropsInterface } from './types';

/**
 * The drag context of the board. It renders once more after every new target, without its
 * children: dnd-kit reads the target from a ref while it renders, and when React skips that
 * render, the areas it scrolls keep the sizes of others (the board jumps sideways on pick-up).
 */
export const BoardDndContext = (props: BoardDndContextPropsInterface) => {
  const { onDragEnd, children } = props;
  const sensors = useDragSensors();
  const [, renderAgain] = useReducer((count: number) => count + 1, 0);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      // A new object on purpose: with the same props `DndContext` would not render.
      accessibility={{
        announcements: DRAG_ANNOUNCEMENTS,
        screenReaderInstructions: { draggable: DRAG_INSTRUCTIONS },
      }}
      onDragEnd={onDragEnd}
    >
      {children}
      <DragTargetObserver onChange={renderAgain} />
    </DndContext>
  );
};
