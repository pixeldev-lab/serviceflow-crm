import { formatMoney } from '@/helpers';
import { useChartPalette } from '@/hooks';

import { formatWholeMoney } from '../../../../helpers';
import styles from './styles.module.css';
import type { ServiceLegendPropsInterface } from './types';

/** The donut's data as a table; hovering a row highlights its segment. */
export const ServiceLegend = (props: ServiceLegendPropsInterface) => {
  const { segments, total, caption, activeCategory, onActiveCategoryChange } = props;
  const palette = useChartPalette();

  return (
    <table className={styles.table} onMouseLeave={() => onActiveCategoryChange(null)}>
      <caption className="visually-hidden">
        {caption}, total {formatMoney(total)}
      </caption>
      <thead className="visually-hidden">
        <tr>
          <th scope="col">Service</th>
          <th scope="col">Revenue</th>
          <th scope="col">Share</th>
        </tr>
      </thead>
      <tbody>
        {segments.map((segment) => {
          const colors = palette.categories[segment.category];

          return (
            <tr
              key={segment.category}
              className={styles.row}
              data-active={activeCategory === segment.category}
              onMouseEnter={() => onActiveCategoryChange(segment.category)}
            >
              <th scope="row" className={styles.name}>
                <span className={styles.nameContent}>
                  <span
                    className={styles.marker}
                    // Data-driven colours: the category's gradient.
                    style={{ background: `linear-gradient(135deg, ${colors.from}, ${colors.to})` }}
                  />
                  {segment.label}
                </span>
              </th>
              <td className={styles.amount}>{formatWholeMoney(segment.amountCents)}</td>
              <td className={styles.share}>{segment.share}%</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};
