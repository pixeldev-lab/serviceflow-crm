import type { ServiceCategoryType } from '@shared/types';

/** Two stops of a diagonal gradient: light top-left to deep bottom-right. */
export interface ChartGradientInterface {
  from: string;
  to: string;
}

export interface ChartPaletteInterface {
  /** Donut segments and legend markers. */
  categories: Record<ServiceCategoryType, ChartGradientInterface>;
  /** Bars of past periods. */
  bar: ChartGradientInterface;
  /** The current period's bar. */
  barCurrent: ChartGradientInterface;
}
