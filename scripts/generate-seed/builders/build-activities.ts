import type { JobStatusType } from '../../../shared/types/index.ts';
import { MINUTES_PER_DAY, TARGET_COUNTS } from '../constants.ts';
import { padNumber } from '../helpers.ts';
import type {
  ActivitySeedInterface,
  ClientSeedInterface,
  InvoiceSeedInterface,
  JobSeedInterface,
} from '../types.ts';

const STATUS_LABELS: Record<JobStatusType, string> = {
  new: 'New',
  scheduled: 'Scheduled',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const RECENT_WINDOW_MINUTES = 14 * MINUTES_PER_DAY;

const formatMoney = (cents: number): string =>
  `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

type ActivityDraftType = Omit<ActivitySeedInterface, 'id'>;

interface ActivitiesContextInterface {
  clients: ClientSeedInterface[];
  jobs: JobSeedInterface[];
  invoices: InvoiceSeedInterface[];
}

/** Recent activity feed derived from the generated jobs and invoices. */
export const buildActivities = (context: ActivitiesContextInterface): ActivitySeedInterface[] => {
  const { clients, jobs, invoices } = context;
  const clientNames = new Map(clients.map((client) => [client.id, client.name]));
  const drafts: ActivityDraftType[] = [];

  jobs.forEach((job) => {
    const clientName = clientNames.get(job.clientId) ?? 'a client';

    job.statusHistory.forEach((entry) => {
      drafts.push(
        entry.status === 'new'
          ? {
              type: 'job_created',
              entityType: 'job',
              entityId: job.id,
              message: `Job #${job.number} created for ${clientName}`,
              createdMinute: entry.minute,
            }
          : {
              type: 'job_status_changed',
              entityType: 'job',
              entityId: job.id,
              message: `Job #${job.number} marked as ${STATUS_LABELS[entry.status]}`,
              createdMinute: entry.minute,
            },
      );
    });
  });

  invoices.forEach((invoice) => {
    const clientName = clientNames.get(invoice.clientId) ?? 'a client';
    const isDraft = invoice.status === 'draft';

    drafts.push({
      type: isDraft ? 'invoice_created' : 'invoice_sent',
      entityType: 'invoice',
      entityId: invoice.id,
      message: isDraft
        ? `Invoice ${invoice.number} drafted for ${clientName}`
        : `Invoice ${invoice.number} sent to ${clientName}`,
      createdMinute: invoice.createdMinute,
    });

    if (invoice.paidMinute !== null) {
      drafts.push({
        type: 'invoice_paid',
        entityType: 'invoice',
        entityId: invoice.id,
        message: `Invoice ${invoice.number} paid by ${clientName} (${formatMoney(invoice.totalCents)})`,
        createdMinute: invoice.paidMinute,
      });
    }
  });

  return drafts
    .filter((draft) => draft.createdMinute <= 0 && draft.createdMinute > -RECENT_WINDOW_MINUTES)
    .sort((first, second) => second.createdMinute - first.createdMinute)
    .slice(0, TARGET_COUNTS.activities)
    .reverse()
    .map((draft, index) => ({ id: `act_${padNumber(index + 1, 3)}`, ...draft }));
};
