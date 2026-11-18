import type { RevenueTrendDatumInterface } from '../../types';
import type { TrendTooltipPropsType } from './types';

/** The hovered bar's datum, or `null` when the tooltip is hidden. */
export const getTrendDatum = (props: TrendTooltipPropsType): RevenueTrendDatumInterface | null => {
  const { active, payload } = props;

  if (!active || !payload?.length) {
    return null;
  }

  return (payload[0]?.payload as RevenueTrendDatumInterface | undefined) ?? null;
};
