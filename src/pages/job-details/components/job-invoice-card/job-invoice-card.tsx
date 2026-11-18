import { Card, Typography } from 'antd';
import { Link } from 'react-router';

import { InvoiceStatusTag } from '@/components';
import { formatDate, formatMoney } from '@/helpers';
import { buildPath } from '@/navigation/route-paths';

import styles from './styles.module.css';
import type { JobInvoiceCardPropsInterface } from './types';

export const JobInvoiceCard = (props: JobInvoiceCardPropsInterface) => {
  const { invoice, jobStatus, linkState } = props;

  return (
    <Card title="Invoice">
      {invoice ? (
        <Link
          to={buildPath.invoiceDetails(invoice.id)}
          state={linkState}
          className={styles.invoice}
        >
          <span className={styles.row}>
            <Typography.Text strong>{invoice.number}</Typography.Text>
            <InvoiceStatusTag status={invoice.status} />
          </span>
          <span className={styles.row}>
            <Typography.Text type="secondary">Due {formatDate(invoice.dueDate)}</Typography.Text>
            <strong className={styles.amount}>{formatMoney(invoice.totalCents)}</strong>
          </span>
        </Link>
      ) : (
        <Typography.Text type="secondary">
          {jobStatus === 'completed'
            ? 'Not invoiced yet.'
            : 'An invoice can be created once the job is completed.'}
        </Typography.Text>
      )}
    </Card>
  );
};
