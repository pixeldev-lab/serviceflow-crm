import type { PaletteOptionInterface } from '../../types';

export type PaletteOptionHandlerType = (option: PaletteOptionInterface) => void;

export interface PaletteOptionPropsInterface {
  option: PaletteOptionInterface;
  isActive: boolean;
  /** Desktop: title and description on one line; phones keep two lines (narrow screen). */
  isSingleLine: boolean;
  onSelect: PaletteOptionHandlerType;
  onHover: PaletteOptionHandlerType;
}
