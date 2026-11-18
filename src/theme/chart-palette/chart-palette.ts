import { PALETTE } from '../palette';
import type { ChartPaletteInterface } from './types';

/** Earthy series colours on sand surfaces; each pair reads as one hue. */
export const LIGHT_CHART_PALETTE: ChartPaletteInterface = {
  categories: {
    lawn_care: { from: '#7dbb8a', to: PALETTE.green500 },
    planting: { from: '#a9cf7f', to: PALETTE.moss500 },
    irrigation: { from: '#7fbcc4', to: PALETTE.lake500 },
    tree_care: { from: '#efc06a', to: PALETTE.ochre500 },
    seasonal: { from: '#e8907a', to: PALETTE.clay500 },
    hardscape: { from: '#bca58d', to: '#8a6a4f' },
  },
  bar: { from: '#a8cbae', to: '#86b38f' },
  barCurrent: { from: PALETTE.green400, to: PALETTE.green600 },
};

/** Slightly brighter and calmer on night surfaces, so segments separate from the background. */
export const DARK_CHART_PALETTE: ChartPaletteInterface = {
  categories: {
    lawn_care: { from: '#7fb98b', to: '#457f53' },
    planting: { from: '#a6c97f', to: '#64903c' },
    irrigation: { from: '#80c0cb', to: '#3d7f8f' },
    tree_care: { from: '#e6b863', to: '#a97a2c' },
    seasonal: { from: '#e6947f', to: '#ad5641' },
    hardscape: { from: '#bba58f', to: '#806451' },
  },
  bar: { from: '#5f7d65', to: '#4c6852' },
  barCurrent: { from: '#7dbb8a', to: '#4b8a5a' },
};
