import { DndContext } from '@dnd-kit/core';
import type { JobListItemInterface } from '@shared/types';
import { act, fireEvent, screen } from '@testing-library/react';
import { createRef } from 'react';
import { expect, it, vi } from 'vitest';

import { useDragSensors } from '@/hooks';
import { createJobListItem, renderPage, stubApi } from '@/testing';

import type { BoardCardContentPropsInterface } from '../board-card-content/types';
import { BoardCard } from './board-card';

const onContentRender = vi.fn<(title: string) => void>();
const onDragStart = vi.fn<VoidFunction>();
const onAction = vi.fn<VoidFunction>();

vi.mock('../board-card-content', () => ({
  BoardCardContent: (props: BoardCardContentPropsInterface) => {
    onContentRender(props.job.title);

    return props.title;
  },
}));

const JOBS: JobListItemInterface[] = ['Mowing', 'Hedges'].map((title) =>
  createJobListItem({ id: title, title }),
);
const FOCUS_JOB_ID_REF = createRef<string>();

const Board = () => (
  <DndContext sensors={useDragSensors()} onDragStart={onDragStart}>
    {JOBS.map((job) => (
      <BoardCard
        key={job.id}
        job={job}
        isDragDisabled={false}
        focusJobIdRef={FOCUS_JOB_ID_REF}
        onScheduleRequest={onAction}
        onStatusChange={onAction}
      />
    ))}
  </DndContext>
);

it('picks up a card without rendering the content of any card again', async () => {
  stubApi({});
  renderPage(<Board />, { path: '/', url: '/' });
  const card = screen.getByRole('link', { name: 'Mowing' });
  onContentRender.mockClear();

  fireEvent.mouseDown(card, { clientX: 10, clientY: 10, button: 0 });
  await act(async () => {
    fireEvent.mouseMove(document, { clientX: 40, clientY: 10 });
    await Promise.resolve();
  });

  expect(onDragStart).toHaveBeenCalledOnce();
  expect(onContentRender).not.toHaveBeenCalled();
});
