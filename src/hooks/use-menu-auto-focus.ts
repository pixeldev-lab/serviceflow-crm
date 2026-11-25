import type { KeyboardEvent, MouseEvent } from 'react';
import { useRef, useState } from 'react';

/**
 * `autoFocus` for an antd `Dropdown` opened by click: true only when the trigger was activated
 * from the keyboard (Enter / Space fire a click with `detail === 0`), so arrow keys reach the
 * menu. Opened with a mouse or a tap, the menu must not focus its first item — antd then paints
 * that item as hovered before the pointer is anywhere near it.
 *
 * Pass `onTriggerClick` to `onClickCapture`: the dropdown opens in its own click handler, which
 * runs before the trigger's `onClick`, so there the first opening would miss the new value.
 *
 * Pass `onMenuKeyDown` to the menu's `onKeyDown`: Escape gives the focus back to the trigger. antd
 * does it only the first time the menu is opened (later its own Escape handler is removed before
 * it runs), and the focus stayed in the hidden menu.
 */
export const useMenuAutoFocus = () => {
  const [isOpenedByKeyboard, setIsOpenedByKeyboard] = useState(false);

  const triggerRef = useRef<HTMLElement>(null);

  const handleTriggerClick = (event: MouseEvent<HTMLElement>) => {
    triggerRef.current = event.currentTarget;
    setIsOpenedByKeyboard(event.detail === 0);
  };

  const handleMenuKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  return {
    autoFocus: isOpenedByKeyboard,
    onTriggerClick: handleTriggerClick,
    onMenuKeyDown: handleMenuKeyDown,
  };
};
