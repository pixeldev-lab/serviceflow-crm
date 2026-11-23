import type { MouseEvent } from 'react';
import { useState } from 'react';

/**
 * `autoFocus` for an antd `Dropdown` opened by click: true only when the trigger was activated
 * from the keyboard (Enter / Space fire a click with `detail === 0`), so arrow keys reach the
 * menu. Opened with a mouse or a tap, the menu must not focus its first item — antd then paints
 * that item as hovered before the pointer is anywhere near it.
 *
 * Pass `onTriggerClick` to `onClickCapture`: the dropdown opens in its own click handler, which
 * runs before the trigger's `onClick`, so there the first opening would miss the new value.
 */
export const useMenuAutoFocus = () => {
  const [isOpenedByKeyboard, setIsOpenedByKeyboard] = useState(false);

  const handleTriggerClick = (event: MouseEvent) => {
    setIsOpenedByKeyboard(event.detail === 0);
  };

  return { autoFocus: isOpenedByKeyboard, onTriggerClick: handleTriggerClick };
};
