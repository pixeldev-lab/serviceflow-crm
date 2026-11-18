import type { ClientJobSummaryInterface, ClientPropertyInterface } from '@shared/types';

import type { BackLinkStateInterface } from '@/hooks';

export interface ClientJobsCardPropsInterface {
  jobs: ClientJobSummaryInterface[];
  /** Route state for the row links, so the next page returns to this client. */
  linkState: BackLinkStateInterface;
  properties: ClientPropertyInterface[];
  onNewJob: () => void;
}
