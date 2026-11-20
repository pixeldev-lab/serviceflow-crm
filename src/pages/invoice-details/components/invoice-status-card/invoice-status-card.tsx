import { Card, Descriptions, Typography } from 'antd';
import { Link } from 'react-router';

import { ClientTypeTag, InvoiceStatusTag } from '@/components';
import { formatDate, formatDateTime, formatMoney } from '@/helpers';
import { buildPath } from '@/navigation/route-paths';

import { getStatusNote } from './helpers';
import styles from './styles.module.css';
import type { InvoiceStatusCardPropsInterface } from './types';

export const InvoiceStatusCard = (props: InvoiceStatusCardPropsInterface) => {
  const { details, linkState, footer } = props;
  const { invoice, client, job } = details;
  const note = getStatusNote(invoice);

  return (
    <Card title="Payment">
      <div className={styles.summary}>
        <Typography.Text type="secondary">
          {invoice.status === 'paid' ? 'Amount paid' : 'Amount due'}
        </Typography.Text>
        <span className={styles.amount}>{formatMoney(invoice.totalCents)}</span>
        <span className={styles.status}>
          <InvoiceStatusTag status={invoice.status} />
          <Typography.Text type={note.tone}>{note.text}</Typography.Text>
        </span>
      </div>
      <Descriptions
        column={1}
        size="small"
        colon={false}
        className={styles.descriptions}
        items={[
          { key: 'issued', label: 'Issued', children: formatDate(invoice.issueDate) },
          ...(invoice.sentAt
            ? [{ key: 'sent', label: 'Sent', children: formatDateTime(invoice.sentAt) }]
            : []),
          { key: 'due', label: 'Due', children: formatDate(invoice.dueDate) },
          {
            key: 'job',
            label: 'Job',
            children: (
              <Link to={buildPath.jobDetails(job.id)} state={linkState} className={styles.link}>
                #{job.number} {job.title}
              </Link>
            ),
          },
          {
            key: 'client',
            label: 'Client',
            children: (
              <span className={styles.client}>
                <Link
                  to={buildPath.clientDetails(client.id)}
                  state={linkState}
                  className={styles.link}
                >
                  {client.name}
                </Link>
                <ClientTypeTag type={client.type} />
              </span>
            ),
          },
        ]}
      />
      {footer && <div className={styles.footer}>{footer}</div>}
    </Card>
  );
};
