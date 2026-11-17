import type { ClientJobSummaryInterface, ClientPropertyInterface } from '@shared/types';

export interface ClientJobsCardPropsInterface {
  jobs: ClientJobSummaryInterface[];
  properties: ClientPropertyInterface[];
  onNewJob: () => void;
}
