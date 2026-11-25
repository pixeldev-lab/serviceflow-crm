import { theme } from 'antd';
import { useId } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { EmptyState, SectionCard } from '@/components';
import { formatMoney, pluralize } from '@/helpers';
import { useChartPalette } from '@/hooks';

import { formatCompactMoney, formatWholeMoney, toSvgId } from '../../helpers';
import { TrendTooltip } from './components';
import { CHART_HEIGHT } from './constants';
import { toTrendData } from './helpers';
import styles from './styles.module.css';
import type { RevenueTrendCardPropsInterface } from './types';

/** Paid revenue by month; the current month is highlighted. */
export const RevenueTrendCard = (props: RevenueTrendCardPropsInterface) => {
  const { months } = props;
  const { token } = theme.useToken();
  const palette = useChartPalette();
  const gradientId = toSvgId(useId());
  const data = toTrendData(months);
  const total = months.reduce((sum, month) => sum + month.amountCents, 0);
  const tick = { fill: token.colorTextSecondary, fontSize: 12 };

  return (
    <SectionCard
      id="revenue-trend"
      title="Revenue trend"
      description={`${formatWholeMoney(total)} paid · last ${months.length} months`}
    >
      {total === 0 ? (
        <EmptyState
          illustration="chart"
          isCompact
          title="No payments yet"
          description="Paid invoices of the last months appear here."
        />
      ) : (
        <>
          <div className={styles.chart} aria-hidden="true">
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <BarChart
                data={data}
                margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
                accessibilityLayer={false}
              >
                <defs>
                  <linearGradient id={`${gradientId}-past`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={palette.bar.from} />
                    <stop offset="100%" stopColor={palette.bar.to} />
                  </linearGradient>
                  <linearGradient id={`${gradientId}-current`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={palette.barCurrent.from} />
                    <stop offset="100%" stopColor={palette.barCurrent.to} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke={token.colorBorderSecondary} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={tick}
                  tickMargin={8}
                />
                <YAxis
                  tickFormatter={formatCompactMoney}
                  tickLine={false}
                  axisLine={false}
                  tick={tick}
                  width={52}
                />
                <Tooltip
                  cursor={{ fill: token.colorFillTertiary, radius: 8 }}
                  content={TrendTooltip}
                  isAnimationActive={false}
                />
                <Bar dataKey="amountCents" radius={[6, 6, 0, 0]} maxBarSize={56}>
                  {data.map((datum) => (
                    <Cell
                      key={datum.month}
                      fill={`url(#${gradientId}-${datum.isCurrent ? 'current' : 'past'})`}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {/* The chart is hidden from screen readers; the same numbers as a table, in a box: a table
              itself is never narrower than its content, so it would widen a narrow page. */}
          <div className="visually-hidden">
            <table>
              <caption>Paid revenue by month</caption>
              <thead>
                <tr>
                  <th scope="col">Month</th>
                  <th scope="col">Revenue</th>
                  <th scope="col">Payments</th>
                </tr>
              </thead>
              <tbody>
                {data.map((datum) => (
                  <tr key={datum.month}>
                    <th scope="row">{datum.longLabel}</th>
                    <td>{formatMoney(datum.amountCents)}</td>
                    <td>{pluralize(datum.count, 'payment')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </SectionCard>
  );
};
