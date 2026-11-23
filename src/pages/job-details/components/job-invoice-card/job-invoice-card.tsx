import { Card, Typography } from 'antd';
import { Link } from 'react-router';

import { InvoiceStatusTag } from '@/components';
import { formatDate, formatMoney } from '@/helpers';
import { buildPath } from '@/navigation/route-paths';

import { CreateInvoiceButton } from '../create-invoice-button';
import styles from './styles.module.css';
import type { JobInvoiceCardPropsInterface } from './types';

export const JobInvoiceCard = (props: JobInvoiceCardPropsInterface) => {
  const { invoice, jobId, jobStatus, linkState } = props;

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
      ) : jobStatus === 'completed' ? (
        <div className={styles.empty}>
          <Typography.Text type="secondary">Not invoiced yet.</Typography.Text>
          <CreateInvoiceButton jobId={jobId} linkState={linkState} type="default" isBlock />
        </div>
      ) : (
        <Typography.Text type="secondary">
          {jobStatus === 'cancelled'
            ? 'Cancelled jobs are not invoiced.'
            : 'An invoice can be created once the job is completed.'}
        </Typography.Text>
      )}
    </Card>
  );
};
