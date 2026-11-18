import { PlusOutlined } from '@ant-design/icons';
import { Button, Card } from 'antd';

import { EmptyState, JobStatusTag } from '@/components';
import { formatDate, formatMoney } from '@/helpers';
import { buildPath } from '@/navigation/route-paths';

import { HistoryRow } from '../history-row';
import styles from './styles.module.css';
import type { ClientJobsCardPropsInterface } from './types';

export const ClientJobsCard = (props: ClientJobsCardPropsInterface) => {
  const { jobs, linkState, properties, onNewJob } = props;
  const propertyLabels = new Map(properties.map((property) => [property.id, property.label]));
  const hasSeveralProperties = properties.length > 1;

  const getSecondary = (number: number, date: string, propertyId: string) =>
    [`#${number}`, formatDate(date), hasSeveralProperties ? propertyLabels.get(propertyId) : null]
      .filter(Boolean)
      .join(' · ');

  return (
    <Card
      title="Job history"
      extra={
        <Button type="link" icon={<PlusOutlined />} onClick={onNewJob}>
          New job
        </Button>
      }
    >
      {jobs.length === 0 ? (
        <EmptyState
          illustration="jobs"
          title="No jobs yet"
          description="Jobs for this client will appear here."
          isCompact
        />
      ) : (
        <ul className={styles.list}>
          {jobs.map((job) => (
            <HistoryRow
              key={job.id}
              to={buildPath.jobDetails(job.id)}
              state={linkState}
              title={job.title}
              secondary={getSecondary(job.number, job.scheduledDate, job.propertyId)}
              status={<JobStatusTag status={job.status} />}
              amount={formatMoney(job.totalCents)}
            />
          ))}
        </ul>
      )}
    </Card>
  );
};
