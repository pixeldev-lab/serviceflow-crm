import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ApiRequestError } from '@/api';
import { renderPage } from '@/testing';

import { RecordErrorState } from './record-error-state';

const renderState = (error: unknown) =>
  renderPage(<RecordErrorState recordName="Job" error={error} onRetry={vi.fn()} />, {
    path: '/jobs/:id',
    url: '/jobs/job_1',
  });

describe('RecordErrorState', () => {
  it('names the missing record in the heading and the tab, without a retry', () => {
    renderState(new ApiRequestError({ code: 'NOT_FOUND', message: 'x', status: 404 }));

    expect(screen.getByRole('heading', { level: 1, name: 'Job not found' })).toBeInTheDocument();
    expect(document.title).toBe('Job not found · ServiceFlow');
    expect(screen.queryByRole('button', { name: /Try again/ })).not.toBeInTheDocument();
  });

  it('keeps the error text and the retry for other failures', () => {
    renderState(new ApiRequestError({ code: 'NETWORK_ERROR', message: 'x', status: 0 }));

    expect(
      screen.getByRole('heading', { level: 1, name: 'Connection problem' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Try again/ })).toBeInTheDocument();
  });
});
