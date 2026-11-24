import { DndContext, DragOverlay, useDraggable } from '@dnd-kit/core';
import { act, createEvent, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useDragSensors } from './use-drag-sensors';

const onDragStart = vi.fn<VoidFunction>();

const Card = () => {
  const { setNodeRef, listeners } = useDraggable({ id: 'card' });

  return (
    <div ref={setNodeRef}>
      <a {...listeners} href="#job">
        Card
      </a>
    </div>
  );
};

const Board = () => (
  <DndContext sensors={useDragSensors()} onDragStart={onDragStart}>
    <Card />
    <DragOverlay dropAnimation={null}>
      <span>Copy</span>
    </DragOverlay>
  </DndContext>
);

const renderBoard = () => {
  render(<Board />);

  return screen.getByRole('link', { name: 'Card' });
};

const press = (card: HTMLElement) => {
  fireEvent.mouseDown(card, { clientX: 10, clientY: 10 });
};

const moveTo = async (clientX: number, clientY: number) => {
  // The copy appears after dnd-kit has measured the card, in a later task.
  await act(async () => {
    fireEvent.mouseMove(document, { clientX, clientY });
    await Promise.resolve();
  });
};

/** Releases the button over the card; true when the browser would then open its link. */
const releaseOpens = async (card: HTMLElement): Promise<boolean> => {
  const click = createEvent.click(card);

  await act(async () => {
    // The click follows the release in the same task.
    fireEvent.mouseUp(document);
    fireEvent(card, click);
    await Promise.resolve();
  });

  return !click.defaultPrevented;
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useDragSensors', () => {
  it('keeps the same sensors between renders, so cards keep their listeners', () => {
    const { result, rerender } = renderHook(() => useDragSensors());
    const sensors = result.current;
    rerender();

    expect(result.current).toBe(sensors);
  });

  it('keeps a press that barely moves a click', async () => {
    const card = renderBoard();
    press(card);
    await moveTo(13, 10);
    expect(onDragStart).not.toHaveBeenCalled();

    expect(await releaseOpens(card)).toBe(true);
  });

  it('starts past 3 px with the copy under the pointer, however far the first move goes', async () => {
    const card = renderBoard();
    press(card);
    await moveTo(60, 30);

    expect(onDragStart).toHaveBeenCalledOnce();
    expect(screen.getByText('Copy').parentElement?.style.transform).toContain(
      'translate3d(50px, 20px, 0',
    );
    await releaseOpens(card);
  });
});
