import { Card, Descriptions } from 'antd';
import { Link } from 'react-router';

import { ClientTypeTag, CrewTag, JobPriority } from '@/components';
import { formatDate, formatDuration, getTimeRange } from '@/helpers';
import { buildPath } from '@/navigation/route-paths';

import styles from './styles.module.css';
import type { JobInfoCardPropsInterface } from './types';

export const JobInfoCard = (props: JobInfoCardPropsInterface) => {
  const { details, linkState } = props;
  const { job, client, property, crew } = details;

  return (
    <Card title="Details">
      <Descriptions
        column={1}
        size="small"
        colon={false}
        className={styles.descriptions}
        items={[
          {
            key: 'client',
            label: 'Client',
            children: (
              <span className={styles.client}>
                <Link to={buildPath.clientDetails(client.id)} state={linkState}>
                  {client.name}
                </Link>
                <ClientTypeTag type={client.type} />
              </span>
            ),
          },
          {
            key: 'property',
            label: 'Property',
            children: (
              <span>
                {property.label}
                <br />
                {property.street}, {property.city}, {property.state} {property.zip}
              </span>
            ),
          },
          {
            key: 'date',
            label: 'When',
            children: (
              <span>
                {formatDate(job.scheduledDate)}
                <br />
                {getTimeRange(job.startTime, job.durationMinutes)} ·{' '}
                {formatDuration(job.durationMinutes)}
              </span>
            ),
          },
          {
            key: 'crew',
            label: 'Crew',
            children: <CrewTag name={crew?.name ?? null} color={crew?.color ?? null} />,
          },
          { key: 'priority', label: 'Priority', children: <JobPriority priority={job.priority} /> },
          {
            key: 'contact',
            label: 'Contact',
            children: (
              <span className={styles.contact}>
                <span>{client.contactName}</span>
                <a href={`tel:${client.phone.replace(/[^\d+]/g, '')}`} className={styles.nowrap}>
                  {client.phone}
                </a>
              </span>
            ),
          },
        ]}
      />
    </Card>
  );
};
