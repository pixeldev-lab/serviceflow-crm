import { Typography } from 'antd';
import { Link } from 'react-router';

import { ClientAvatar, ClientTypeTag, InfiniteScrollFooter } from '@/components';
import { formatDate, formatMoney, pluralize } from '@/helpers';
import { useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import styles from './styles.module.css';
import type { ClientsCardsPropsInterface } from './types';

export const ClientsCards = (props: ClientsCardsPropsInterface) => {
  const { clients, total, hasMore, isLoadingMore, onLoadMore } = props;
  const linkState = useOriginState('Clients');
  const countLabel = pluralize(total, 'client');

  return (
    <div className={styles.root}>
      <Typography.Text type="secondary" className={styles.count}>
        {countLabel}
      </Typography.Text>
      <ul className={styles.list}>
        {clients.map((client) => (
          <li key={client.id}>
            <Link to={buildPath.clientDetails(client.id)} state={linkState} className={styles.card}>
              <div className={styles.header}>
                <ClientAvatar name={client.name} type={client.type} />
                <div className={styles.title}>
                  <Typography.Text strong ellipsis>
                    {client.name}
                  </Typography.Text>
                  <Typography.Text type="secondary" className={styles.subtitle} ellipsis>
                    {[client.primaryCity, pluralize(client.jobsCount, 'job')]
                      .filter(Boolean)
                      .join(' · ')}
                  </Typography.Text>
                </div>
                <ClientTypeTag type={client.type} />
              </div>
              <div className={styles.meta}>
                <span>
                  <Typography.Text type="secondary">Lifetime value </Typography.Text>
                  <strong>{formatMoney(client.lifetimeValueCents)}</strong>
                </span>
                {client.lastJobDate && (
                  <Typography.Text type="secondary">
                    Last job {formatDate(client.lastJobDate)}
                  </Typography.Text>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <InfiniteScrollFooter
        loadedCount={clients.length}
        hasMore={hasMore}
        isLoading={isLoadingMore}
        onLoadMore={onLoadMore}
        endLabel={`All ${countLabel} shown`}
      />
    </div>
  );
};
