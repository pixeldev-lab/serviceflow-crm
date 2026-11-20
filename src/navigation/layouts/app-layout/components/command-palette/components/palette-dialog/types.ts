import type { InputRef } from 'antd';
import type { RefObject } from 'react';

export type PaletteAfterCloseHandlerType = (hasNavigated: boolean) => void;

export interface PaletteDialogPropsInterface {
  isOpen: boolean;
  /** Phones: the search bar overlay instead of a dialog box. */
  isCompact?: boolean;
  /** Phones: distance of the header from the top of the window when the palette opened. */
  headerTop: number;
  /** Name of the page the palette was opened on; records opened from it link back to it. */
  originLabel: string;
  /** The search field; the opener focuses it inside the click or key press that opens it. */
  inputRef: RefObject<InputRef | null>;
  onClose: () => void;
  /** Once closed (after the desktop close animation); `hasNavigated` is false for Escape, a
   * click outside, "Cancel" or the shortcut. */
  onAfterClose: PaletteAfterCloseHandlerType;
}
