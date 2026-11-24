import { describe, expect, it } from 'vitest';

import { getCompletionDialog } from './helpers';

describe('getCompletionDialog', () => {
  it('names the job and never offers "Cancel", which is also a status', () => {
    expect(getCompletionDialog({ jobNumber: 1181 })).toEqual({
      title: 'Complete job #1181?',
      content: 'Completed jobs cannot be edited or reopened.',
      okText: 'Complete job',
      cancelText: 'Keep in progress',
    });
  });

  it('counts the selected jobs', () => {
    expect(getCompletionDialog({ jobCount: 1 })).toMatchObject({
      title: 'Complete 1 selected job?',
      okText: 'Complete job',
    });
    expect(getCompletionDialog({ jobCount: 3 })).toMatchObject({
      title: 'Complete 3 selected jobs?',
      okText: 'Complete jobs',
      cancelText: 'Keep as is',
    });
  });
});
