import { pluralize } from '@/helpers';

import { FINAL_STATUS_NOTE } from './constants';
import type { CompletionDialogInterface, CompletionType } from './types';

/** The texts of the dialog. The second button is not "Cancel": for jobs that is also a status. */
export const getCompletionDialog = (completion: CompletionType): CompletionDialogInterface => {
  if ('jobNumber' in completion) {
    return {
      title: `Complete job #${completion.jobNumber}?`,
      content: FINAL_STATUS_NOTE,
      okText: 'Complete job',
      cancelText: 'Keep in progress',
    };
  }

  const { jobCount } = completion;

  return {
    title: `Complete ${pluralize(jobCount, 'selected job')}?`,
    content: `Only jobs in progress will be completed; the others will be skipped. ${FINAL_STATUS_NOTE}`,
    okText: jobCount === 1 ? 'Complete job' : 'Complete jobs',
    cancelText: 'Keep as is',
  };
};
