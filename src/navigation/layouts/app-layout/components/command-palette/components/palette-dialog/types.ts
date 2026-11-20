export type PaletteAfterCloseHandlerType = (hasNavigated: boolean) => void;

export interface PaletteDialogPropsInterface {
  isOpen: boolean;
  /** Phones: full screen. */
  isCompact?: boolean;
  /** Name of the page the palette was opened on; records opened from it link back to it. */
  originLabel: string;
  onClose: () => void;
  /** After the close animation; `hasNavigated` is false for Escape, the close button and the theme switch. */
  onAfterClose: PaletteAfterCloseHandlerType;
}
