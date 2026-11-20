import type { PaletteOptionInterface } from '../../types';

export type PaletteOptionHandlerType = (option: PaletteOptionInterface) => void;

export interface PaletteOptionPropsInterface {
  option: PaletteOptionInterface;
  isActive: boolean;
  onSelect: PaletteOptionHandlerType;
  onHover: PaletteOptionHandlerType;
}
