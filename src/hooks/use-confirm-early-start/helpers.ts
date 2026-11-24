import { formatDate, pluralize } from '@/helpers';

import type { EarlyStartDialogInterface, EarlyStartType } from './types';

/** The texts of the dialog. The second button is not "Cancel": for jobs that is also a status. */
export const getEarlyStartDialog = (start: EarlyStartType): EarlyStartDialogInterface => {
  if ('jobNumber' in start) {
    return {
      title: `Start job #${start.jobNumber} early?`,
      content: `It is scheduled for ${formatDate(start.scheduledDate)}.`,
      okText: 'Start job',
      cancelText: 'Keep scheduled',
    };
  }

  const { jobCount, earlyCount } = start;
  const verb = earlyCount === 1 ? 'is' : 'are';

  return {
    title: `Start ${pluralize(earlyCount, 'job')} early?`,
    content: `${earlyCount} of ${pluralize(jobCount, 'selected job')} ${verb} scheduled for a later day. Only scheduled jobs will be started; the others will be skipped.`,
    okText: jobCount === 1 ? 'Start job' : 'Start jobs',
    cancelText: 'Keep as is',
  };
};
