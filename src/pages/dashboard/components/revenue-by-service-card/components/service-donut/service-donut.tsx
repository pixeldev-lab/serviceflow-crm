import { useId } from 'react';
import { Cell, Pie, PieChart } from 'recharts';

import { useChartPalette } from '@/hooks';

import { formatWholeMoney, toSvgId } from '../../../../helpers';
import { DIMMED_OPACITY, DONUT_INNER_RADIUS, DONUT_OUTER_RADIUS, DONUT_SIZE } from './constants';
import styles from './styles.module.css';
import type { ServiceDonutPropsInterface } from './types';

/** Decorative for screen readers: the legend table carries the same numbers. */
export const ServiceDonut = (props: ServiceDonutPropsInterface) => {
  const { segments, total, activeCategory, onActiveCategoryChange } = props;
  const palette = useChartPalette();
  const gradientId = toSvgId(useId());
  const activeSegment = segments.find((segment) => segment.category === activeCategory);

  return (
    <div className={styles.root} aria-hidden="true">
      <PieChart width={DONUT_SIZE} height={DONUT_SIZE} accessibilityLayer={false}>
        <defs>
          {segments.map((segment) => (
            <linearGradient
              key={segment.category}
              id={`${gradientId}-${segment.category}`}
              x1="0"
              y1="0"
              x2="1"
              y2="1"
            >
              <stop offset="0%" stopColor={palette.categories[segment.category].from} />
              <stop offset="100%" stopColor={palette.categories[segment.category].to} />
            </linearGradient>
          ))}
        </defs>
        <Pie
          data={segments}
          dataKey="amountCents"
          nameKey="label"
          innerRadius={DONUT_INNER_RADIUS}
          outerRadius={DONUT_OUTER_RADIUS}
          startAngle={90}
          endAngle={-270}
          paddingAngle={2}
          cornerRadius={6}
          stroke="none"
          rootTabIndex={-1}
          onMouseEnter={(_, index) => onActiveCategoryChange(segments[index]?.category ?? null)}
          onMouseLeave={() => onActiveCategoryChange(null)}
        >
          {segments.map((segment) => (
            <Cell
              key={segment.category}
              fill={`url(#${gradientId}-${segment.category})`}
              fillOpacity={
                activeCategory && activeCategory !== segment.category ? DIMMED_OPACITY : 1
              }
              className={styles.segment}
            />
          ))}
        </Pie>
      </PieChart>
      <div className={styles.center}>
        <span className={styles.amount}>
          {formatWholeMoney(activeSegment ? activeSegment.amountCents : total)}
        </span>
        <span className={styles.label}>
          {activeSegment ? `${activeSegment.label} · ${activeSegment.share}%` : 'Total revenue'}
        </span>
      </div>
    </div>
  );
};
