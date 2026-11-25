import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useIgnoreHeldEnter } from './use-ignore-held-enter';

interface ControlsPropsInterface {
  onKeyDown: VoidFunction;
}

const Controls = (props: ControlsPropsInterface) => {
  const { onKeyDown } = props;
  useIgnoreHeldEnter();

  return (
    <div onKeyDown={onKeyDown}>
      <button type="button">
        <span>Save</span>
      </button>
      <ul role="menu">
        <li role="menuitem" tabIndex={-1}>
          Paid
        </li>
      </ul>
      <div role="checkbox" aria-checked={false} tabIndex={0}>
        Job
      </div>
      <input aria-label="Name" />
    </div>
  );
};

const renderControls = () => {
  const handleKeyDown = vi.fn();
  render(<Controls onKeyDown={handleKeyDown} />);

  return handleKeyDown;
};

/** The event's result is false when its default (the click) was prevented. */
const pressKey = (element: HTMLElement, key: string, repeat: boolean) =>
  fireEvent.keyDown(element, { key, repeat });

describe('useIgnoreHeldEnter', () => {
  it.each(['button', 'menuitem', 'checkbox'])('ignores Enter held down on a %s', (role) => {
    const handleKeyDown = renderControls();
    const control = screen.getByRole(role);

    expect(pressKey(control, 'Enter', false)).toBe(true);
    expect(handleKeyDown).toHaveBeenCalledTimes(1);

    expect(pressKey(control, 'Enter', true)).toBe(false);
    expect(handleKeyDown).toHaveBeenCalledTimes(1);
  });

  it('leaves other held keys and text fields alone', () => {
    const handleKeyDown = renderControls();

    expect(pressKey(screen.getByRole('menuitem'), 'ArrowDown', true)).toBe(true);
    expect(pressKey(screen.getByRole('textbox'), 'Enter', true)).toBe(true);
    expect(handleKeyDown).toHaveBeenCalledTimes(2);
  });

  it('stops with the component', () => {
    const { unmount } = render(<Controls onKeyDown={vi.fn()} />);
    unmount();

    const button = document.createElement('button');
    document.body.append(button);

    expect(pressKey(button, 'Enter', true)).toBe(true);
    button.remove();
  });
});
