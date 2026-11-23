import type { JobDetailsInterface, JobListItemInterface } from '@shared/types';

/** The job as lists hold it, for the schedule dialog and the optimistic move. */
export const toJobListItem = (details: JobDetailsInterface): JobListItemInterface => ({
  ...details.job,
  clientName: details.client.name,
  clientType: details.client.type,
  propertyLabel: details.property.label,
  propertyCity: details.property.city,
  crewName: details.crew?.name ?? null,
  crewColor: details.crew?.color ?? null,
  invoiceId: details.invoice?.id ?? null,
});
