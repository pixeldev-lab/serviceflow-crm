import { useDndContext } from '@dnd-kit/core';
import { useLayoutEffect } from 'react';

import type { DragTargetObserverPropsInterface } from './types';

/** Calls back in the commit that changed the column under the pointer. */
export const DragTargetObserver = (props: DragTargetObserverPropsInterface) => {
  const { onChange } = props;
  const { over } = useDndContext();
  const overId = over?.id;

  useLayoutEffect(() => {
    onChange();
  }, [overId, onChange]);

  return null;
};
