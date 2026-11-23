import { addDays, getMonthStart } from '@shared/helpers';
import type { DashboardComparisonInterface, DashboardInterface } from '@shared/types';

import { buildListPath, formatMoney, pluralize } from '@/helpers';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import { getPercentChange } from '../../helpers';
import { AVERAGE_JOB_VALUE_DAYS } from './constants';
import type { KpiCardInterface, KpiChangeInterface } from './types';

const toChange = (
  comparison: DashboardComparisonInterface,
  label: string,
  description: string,
): KpiChangeInterface | null => {
  const percent = getPercentChange(comparison.amountCents, comparison.previousAmountCents);

  return percent === null ? null : { percent, label, description };
};

export const buildKpiCards = (dashboard: DashboardInterface): KpiCardInterface[] => {
  const { kpis, today } = dashboard;
  const { revenue, openJobs, overdueInvoices, averageJobValue } = kpis;

  return [
    {
      key: 'revenue',
      label: 'Revenue this month',
      value: formatMoney(revenue.amountCents),
      path: buildListPath(ROUTE_PATHS.invoices, {
        status: ['paid'],
        paidFrom: getMonthStart(today),
        paidTo: today,
      }),
      note: pluralize(revenue.count, 'payment'),
      tone: 'default',
      change: toChange(
        revenue,
        'vs last month',
        `Compared with the same days of last month: ${formatMoney(revenue.previousAmountCents)}`,
      ),
    },
    {
      key: 'open-jobs',
      label: 'Open jobs',
      value: String(openJobs.count),
      path: buildListPath(ROUTE_PATHS.jobs, { status: ['new', 'scheduled', 'in_progress'] }),
      note:
        openJobs.unassignedCount > 0
          ? `${openJobs.unassignedCount} without a crew`
          : 'All assigned to crews',
      tone: 'default',
      change: null,
    },
    {
      key: 'overdue',
      label: 'Overdue invoices',
      value: formatMoney(overdueInvoices.amountCents),
      path: buildListPath(ROUTE_PATHS.invoices, { status: ['overdue'] }),
      note:
        overdueInvoices.count > 0 ? pluralize(overdueInvoices.count, 'invoice') : 'Nothing overdue',
      tone: overdueInvoices.count > 0 ? 'danger' : 'default',
      change: null,
    },
    {
      key: 'average-job-value',
      label: 'Average job value',
      value: formatMoney(averageJobValue.amountCents),
      path: buildListPath(ROUTE_PATHS.jobs, {
        status: ['completed'],
        dateFrom: addDays(today, -(AVERAGE_JOB_VALUE_DAYS - 1)),
        dateTo: today,
      }),
      note: `${pluralize(averageJobValue.count, 'job')} in ${AVERAGE_JOB_VALUE_DAYS} days`,
      tone: 'default',
      change: toChange(
        averageJobValue,
        `vs prior ${AVERAGE_JOB_VALUE_DAYS} days`,
        `Compared with the ${AVERAGE_JOB_VALUE_DAYS} days before: ${formatMoney(averageJobValue.previousAmountCents)}`,
      ),
    },
  ];
};
