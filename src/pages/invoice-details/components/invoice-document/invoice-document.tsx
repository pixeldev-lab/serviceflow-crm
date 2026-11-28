import { Card } from 'antd';
import { Link } from 'react-router';

import { InvoiceStatusTag, WrappableEmail } from '@/components';
import { formatDate } from '@/helpers';
import { buildPath } from '@/navigation/route-paths';

import { InvoiceLineItems } from '../invoice-line-items';
import styles from './styles.module.css';
import type { InvoiceDocumentPropsInterface } from './types';

/** The invoice as the client would see it; this card is what gets printed. */
export const InvoiceDocument = (props: InvoiceDocumentPropsInterface) => {
  const { details, linkState } = props;
  const { invoice, client, job, serviceAddress, company } = details;

  return (
    <Card className={styles.card}>
      <article className={styles.document} aria-label={`Invoice ${invoice.number}`}>
        <header className={styles.header}>
          <div className={styles.company}>
            <span className={styles.companyName}>{company.name}</span>
            <span>{company.address}</span>
            <span>{company.phone}</span>
            <span>{company.email}</span>
            <span>{company.website}</span>
          </div>
          <div className={styles.heading}>
            <span className={styles.kind}>Invoice</span>
            <span className={styles.number}>{invoice.number}</span>
            <InvoiceStatusTag status={invoice.status} />
          </div>
        </header>

        <dl className={styles.facts}>
          <div className={styles.fact}>
            <dt>Bill to</dt>
            <dd>
              <Link
                to={buildPath.clientDetails(client.id)}
                state={linkState}
                className={styles.strong}
              >
                {client.name}
              </Link>
              {client.type === 'commercial' && <span>Attn: {client.contactName}</span>}
              <span>
                <WrappableEmail email={client.email} />
              </span>
              <span className={styles.nowrap}>{client.phone}</span>
            </dd>
          </div>
          <div className={styles.fact}>
            <dt>Service address</dt>
            <dd>
              <span className={styles.strong}>{serviceAddress.label}</span>
              <span>{serviceAddress.street}</span>
              <span>
                {serviceAddress.city}, {serviceAddress.state} {serviceAddress.zip}
              </span>
            </dd>
          </div>
          <div className={styles.fact}>
            <dt>Details</dt>
            <dd className={styles.dates}>
              <span>
                Issued <strong className={styles.nowrap}>{formatDate(invoice.issueDate)}</strong>
              </span>
              <span>
                Due <strong className={styles.nowrap}>{formatDate(invoice.dueDate)}</strong>
              </span>
              <span>
                For{' '}
                <Link
                  to={buildPath.jobDetails(job.id)}
                  state={linkState}
                  className={styles.inlineLink}
                >
                  Job #{job.number}
                </Link>{' '}
                on <span className={styles.nowrap}>{formatDate(job.scheduledDate)}</span>
              </span>
            </dd>
          </div>
        </dl>

        <InvoiceLineItems invoice={invoice} taxRateBps={company.taxRateBps} />

        {invoice.note && (
          <section className={styles.note} aria-labelledby={`invoice-note-${invoice.id}`}>
            <h2 id={`invoice-note-${invoice.id}`} className={styles.noteTitle}>
              Note
            </h2>
            <p className={styles.noteText}>{invoice.note}</p>
          </section>
        )}

        <footer className={styles.footer}>
          {invoice.status === 'paid' && invoice.paidAt
            ? `Paid on ${formatDate(invoice.paidAt)}. Thank you for your business!`
            : `Payment is due by ${formatDate(invoice.dueDate)}. Thank you for your business!`}
        </footer>
      </article>
    </Card>
  );
};
