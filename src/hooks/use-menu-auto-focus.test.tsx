import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dropdown } from 'antd';
import type { MouseEvent } from 'react';
import { describe, expect, it } from 'vitest';

import { useMenuAutoFocus } from './use-menu-auto-focus';

const clickWithDetail = (detail: number) => ({ detail }) as MouseEvent<HTMLElement>;

const Menu = () => {
  // Without `autoFocus`: antd applies it a few frames later, at no certain moment of a test.
  const { onTriggerClick, onMenuKeyDown } = useMenuAutoFocus();

  return (
    <Dropdown
      menu={{ items: [{ key: 'edit', label: 'Edit' }], onKeyDown: onMenuKeyDown }}
      trigger={['click']}
    >
      <button type="button" onClickCapture={onTriggerClick}>
        Actions
      </button>
    </Dropdown>
  );
};

describe('useMenuAutoFocus', () => {
  it('focuses the menu after a keyboard click and not after a pointer click', () => {
    const { result } = renderHook(() => useMenuAutoFocus());
    expect(result.current.autoFocus).toBe(false);

    // Enter / Space on a button fire a click with detail 0.
    act(() => result.current.onTriggerClick(clickWithDetail(0)));
    expect(result.current.autoFocus).toBe(true);

    act(() => result.current.onTriggerClick(clickWithDetail(1)));
    expect(result.current.autoFocus).toBe(false);
  });

  it('gives the focus back to the trigger on Escape, every time', async () => {
    const user = userEvent.setup();
    render(<Menu />);
    const trigger = screen.getByRole('button', { name: 'Actions' });

    for (const round of [1, 2, 3]) {
      trigger.focus();
      await user.keyboard('{Enter}');
      const item = await screen.findByRole('menuitem', { name: 'Edit' });
      act(() => item.focus());
      await user.keyboard('{Escape}');

      expect(trigger, `round ${round}`).toHaveFocus();
    }
  });
});
