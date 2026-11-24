import type { DndContextProps } from '@dnd-kit/core';
import type { ReactNode } from 'react';

export interface BoardDndContextPropsInterface {
  onDragEnd: DndContextProps['onDragEnd'];
  children: ReactNode;
}
