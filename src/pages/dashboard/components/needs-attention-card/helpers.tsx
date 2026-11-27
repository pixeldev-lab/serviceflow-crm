import {
  ClockCircleOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  FileAddOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { addDays } from '@shared/helpers';
import { UNASSIGNED_CREW_ID } from '@shared/schemas';

import { buildListPath, formatMoney, formatShortDay, pluralize } from '@/helpers';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import { DAY_MS, OPEN_STATUSES } from './constants';
import type { AttentionItemInterface, NeedsAttentionCardPropsInterface } from './types';

/** Whole days from one `YYYY-MM-DD` to another. */
const getDaysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

/** Rows by urgency; a row with nothing to do is left out. */
export const buildAttentionItems = (
  props: NeedsAttentionCardPropsInterface,
): AttentionItemInterface[] => {
  const { attention, today } = props;
  const { overdueInvoices, pastOpenJobs, unassignedJobs, uninvoicedJobs, draftInvoices } =
    attention;
  const oldestDays = overdueInvoices.oldestDueDate
    ? getDaysBetween(overdueInvoices.oldestDueDate, today)
    : 0;
  const items: AttentionItemInterface[] = [
    {
      key: 'overdue',
      label: 'Overdue invoices',
      detail: `${formatMoney(overdueInvoices.amountCents)} · oldest ${pluralize(oldestDays, 'day')} late`,
      count: overdueInvoices.count,
      path: buildListPath(ROUTE_PATHS.invoices, { status: ['overdue'] }),
      icon: <ExclamationCircleOutlined />,
      tone: 'error',
    },
    {
      key: 'past-open',
      label: 'Past jobs still open',
      detail: 'Complete or reschedule them',
      count: pastOpenJobs.count,
      path: buildListPath(ROUTE_PATHS.jobs, {
        status: OPEN_STATUSES,
        dateTo: addDays(today, -1),
      }),
      icon: <ClockCircleOutlined />,
      tone: 'warning',
    },
    {
      key: 'unassigned',
      label: 'Jobs without a crew',
      detail: unassignedJobs.earliestDate
        ? `Earliest ${formatShortDay(unassignedJobs.earliestDate)}`
        : '',
      count: unassignedJobs.count,
      path: buildListPath(ROUTE_PATHS.jobs, {
        status: OPEN_STATUSES,
        crewId: [UNASSIGNED_CREW_ID],
      }),
      icon: <TeamOutlined />,
      tone: 'warning',
    },
    {
      key: 'uninvoiced',
      label: 'Completed, not invoiced',
      detail: 'Ready to invoice',
      count: uninvoicedJobs.count,
      path: buildListPath(ROUTE_PATHS.jobs, { status: ['completed'], invoice: 'none' }),
      icon: <FileAddOutlined />,
      tone: 'info',
    },
    {
      key: 'drafts',
      label: 'Draft invoices',
      detail: 'Not sent yet',
      count: draftInvoices.count,
      path: buildListPath(ROUTE_PATHS.invoices, { status: ['draft'] }),
      icon: <EditOutlined />,
      tone: 'neutral',
    },
  ];

  return items.filter((item) => item.count > 0);
};
