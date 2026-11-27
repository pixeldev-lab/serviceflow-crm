/**
 * How far the bottom of a fixed layer (`inset: 0`) reaches below what the browser shows. Safari on
 * iPhone lays such a layer out under its bottom toolbar; the visual viewport is what is visible.
 */
export const getHiddenBottom = (layerBottom: number, viewport: VisualViewport | null) => {
  // A zoomed page shows only a part of the layer; that is not a bar covering it.
  if (!viewport || viewport.scale !== 1) {
    return 0;
  }

  return Math.max(0, Math.round(layerBottom - (viewport.offsetTop + viewport.height)));
};

const TYPING_INPUT_TYPES = new Set(['text', 'search', 'email', 'tel', 'url', 'number', 'password']);

/** A focused field that opens the on-screen keyboard, which shrinks the visual viewport too. */
export const isTyping = (element: Element | null) =>
  element instanceof HTMLTextAreaElement ||
  (element instanceof HTMLInputElement &&
    TYPING_INPUT_TYPES.has(element.type) &&
    !element.readOnly) ||
  (element instanceof HTMLElement && element.isContentEditable);
