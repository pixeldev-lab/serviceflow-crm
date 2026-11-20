import type { PaletteGroupInterface } from '../../types';
import type { PaletteOptionHandlerType } from '../palette-option';

export interface PaletteResultsPropsInterface {
  groups: PaletteGroupInterface[];
  activeOptionId: string | undefined;
  /** Records from the previous text are shown while the next ones load. */
  isBusy: boolean;
  /** Desktop: one line per row. */
  isSingleLine: boolean;
  onSelect: PaletteOptionHandlerType;
  onHover: PaletteOptionHandlerType;
}
