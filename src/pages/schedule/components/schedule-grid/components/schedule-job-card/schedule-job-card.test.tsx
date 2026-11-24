import { DndContext } from '@dnd-kit/core';
import type { JobListItemInterface } from '@shared/types';
import { act, fireEvent, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { useDragSensors } from '@/hooks';
import { createJobListItem, renderPage, stubApi } from '@/testing';

import type { ScheduleJobCardContentPropsInterface } from '../schedule-job-card-content/types';
import { ScheduleJobCard } from './schedule-job-card';

const onContentRender = vi.fn<(title: string) => void>();
const onDragStart = vi.fn<VoidFunction>();
const onAction = vi.fn<VoidFunction>();

vi.mock('../schedule-job-card-content', () => ({
  ScheduleJobCardContent: (props: ScheduleJobCardContentPropsInterface) => {
    onContentRender(props.job.title);

    return props.job.title;
  },
}));

const JOBS: JobListItemInterface[] = ['Mowing', 'Hedges'].map((title) =>
  createJobListItem({ id: title, title }),
);

const Week = () => (
  <DndContext sensors={useDragSensors()} onDragStart={onDragStart}>
    {JOBS.map((job) => (
      <ScheduleJobCard key={job.id} job={job} isDragDisabled={false} onMoveRequest={onAction} />
    ))}
  </DndContext>
);

it('picks up a card without rendering the content of any card again', async () => {
  stubApi({});
  renderPage(<Week />, { path: '/', url: '/' });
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
