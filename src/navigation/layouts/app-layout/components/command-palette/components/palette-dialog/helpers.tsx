import { FileTextOutlined, RightOutlined, ToolOutlined } from '@ant-design/icons';
import type { SearchResultsInterface } from '@shared/types';

import { ClientAvatar, InvoiceStatusTag, JobStatusTag } from '@/components';
import { CLIENT_TYPE_LABELS } from '@/constants';
import { buildListPath, formatMoney, formatShortDay, pluralize } from '@/helpers';
import { ROUTE_PATHS, buildPath } from '@/navigation/route-paths';

import type { PaletteGroupInterface, PaletteOptionInterface } from '../../types';
import styles from './styles.module.css';

const buildSeeAllOption = (
  id: string,
  total: number,
  shownCount: number,
  noun: string,
  path: string,
  search: string,
): PaletteOptionInterface[] =>
  total > shownCount
    ? [
        {
          id: `see-all-${id}`,
          title: `See all ${pluralize(total, noun)}`,
          icon: <RightOutlined />,
          path: buildListPath(path, { search }),
          hasOrigin: false,
        },
      ]
    : [];

/** Record groups (clients, jobs, invoices) with "See all N …" when the list has more. */
export const buildRecordGroups = (
  results: SearchResultsInterface,
  search: string,
): PaletteGroupInterface[] => {
  const { clients, jobs, invoices } = results;
  const groups: PaletteGroupInterface[] = [
    {
      id: 'clients',
      title: 'Clients',
      options: [
        ...clients.items.map((client) => ({
          id: `client-${client.id}`,
          title: client.name,
          description: [CLIENT_TYPE_LABELS[client.type], client.primaryCity]
            .filter(Boolean)
            .join(' · '),
          icon: <ClientAvatar name={client.name} type={client.type} size={24} />,
          path: buildPath.clientDetails(client.id),
          hasOrigin: true,
        })),
        ...buildSeeAllOption(
          'clients',
          clients.total,
          clients.items.length,
          'client',
          ROUTE_PATHS.clients,
          search,
        ),
      ],
    },
    {
      id: 'jobs',
      title: 'Jobs',
      options: [
        ...jobs.items.map((job) => ({
          id: `job-${job.id}`,
          title: `#${job.number} · ${job.title}`,
          description: `${job.clientName} · ${formatShortDay(job.scheduledDate)}`,
          icon: <ToolOutlined />,
          extra: <JobStatusTag status={job.status} />,
          path: buildPath.jobDetails(job.id),
          hasOrigin: true,
        })),
        ...buildSeeAllOption(
          'jobs',
          jobs.total,
          jobs.items.length,
          'job',
          ROUTE_PATHS.jobs,
          search,
        ),
      ],
    },
    {
      id: 'invoices',
      title: 'Invoices',
      options: [
        ...invoices.items.map((invoice) => ({
          id: `invoice-${invoice.id}`,
          title: invoice.number,
          description: `${invoice.clientName} · Job #${invoice.jobNumber}`,
          icon: <FileTextOutlined />,
          extra: (
            <>
              <span className={styles.amount}>{formatMoney(invoice.totalCents)}</span>
              <InvoiceStatusTag status={invoice.status} />
            </>
          ),
          path: buildPath.invoiceDetails(invoice.id),
          hasOrigin: true,
        })),
        ...buildSeeAllOption(
          'invoices',
          invoices.total,
          invoices.items.length,
          'invoice',
          ROUTE_PATHS.invoices,
          search,
        ),
      ],
    },
  ];

  return groups.filter((group) => group.options.length > 0);
};

export const getGroupOptions = (groups: PaletteGroupInterface[]): PaletteOptionInterface[] =>
  groups.flatMap((group) => group.options);
