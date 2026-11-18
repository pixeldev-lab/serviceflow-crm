import type { TooltipContentProps, TooltipValueType } from 'recharts';

/** Recharts passes the generic tooltip props; the datum is read from `payload`. */
export type TrendTooltipPropsType = TooltipContentProps<TooltipValueType, string | number>;
