import { formatMoney } from '@/helpers';

import { PERCENT_FORMAT, QUANTITY_FORMAT } from './constants';
import styles from './styles.module.css';
import type { InvoiceLineItemsPropsInterface } from './types';

/**
 * Line items and totals as a real table, so it reads and prints like a document. On phones the
 * unit price moves under the service name; the empty first cell of a total row goes with its
 * column, so the totals stay in line with the amounts.
 */
export const InvoiceLineItems = (props: InvoiceLineItemsPropsInterface) => {
  const { invoice, taxRateBps } = props;
  const isPaid = invoice.status === 'paid';

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Service</th>
          <th scope="col" className={styles.number}>
            Qty
          </th>
          <th scope="col" className={`${styles.number} ${styles.priceCell}`}>
            Unit price
          </th>
          <th scope="col" className={styles.number}>
            Amount
          </th>
        </tr>
      </thead>
      <tbody>
        {invoice.lineItems.map((item) => (
          <tr key={item.serviceId}>
            <td>
              <span className={styles.service}>{item.name}</span>
              <span className={styles.phonePrice}>
                {formatMoney(item.unitPriceCents)} / {item.unit}
              </span>
            </td>
            <td className={styles.number}>{QUANTITY_FORMAT.format(item.quantity)}</td>
            <td className={`${styles.number} ${styles.priceCell}`}>
              {formatMoney(item.unitPriceCents)} <span className={styles.unit}>/ {item.unit}</span>
            </td>
            <td className={styles.number}>
              {formatMoney(Math.round(item.quantity * item.unitPriceCents))}
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <td className={styles.spacer} />
          <th scope="row" colSpan={2}>
            Subtotal
          </th>
          <td className={styles.number}>{formatMoney(invoice.subtotalCents)}</td>
        </tr>
        <tr>
          <td className={styles.spacer} />
          <th scope="row" colSpan={2}>
            Tax ({PERCENT_FORMAT.format(taxRateBps / 100)}%)
          </th>
          <td className={styles.number}>{formatMoney(invoice.taxCents)}</td>
        </tr>
        <tr className={styles.total}>
          <td className={styles.spacer} />
          <th scope="row" colSpan={2}>
            {isPaid ? 'Total paid' : 'Total due'}
          </th>
          <td className={styles.number}>{formatMoney(invoice.totalCents)}</td>
        </tr>
      </tfoot>
    </table>
  );
};
