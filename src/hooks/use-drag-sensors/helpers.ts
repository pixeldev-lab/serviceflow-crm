const blockClick = (event: MouseEvent) => {
  event.preventDefault();
  event.stopPropagation();
};

/**
 * Drops the click that ends the current press. dnd-kit only keeps it from React for a moment, so
 * the browser itself would still follow a link. A new press always clicks again.
 */
export const blockNextClick = () => {
  const press = new AbortController();
  const { signal } = press;

  window.addEventListener('click', blockClick, { capture: true, signal });
  // The click comes right after the release, in the same task.
  window.addEventListener('mouseup', () => setTimeout(() => press.abort()), {
    capture: true,
    signal,
  });
  window.addEventListener('mousedown', () => press.abort(), { capture: true, signal });
};
