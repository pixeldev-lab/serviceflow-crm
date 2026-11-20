import { API_ROUTES } from '@shared/constants';
import { screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiErrorResponse, renderPage, stubApi } from '@/testing';

import { ExportCsvButton } from './export-csv-button';

const renderButton = () =>
  renderPage(
    <ExportCsvButton
      route={API_ROUTES.jobsExport}
      params={{ status: ['completed'], search: 'oak', page: 2 }}
    />,
    { path: '/jobs', url: '/jobs' },
  );

describe('ExportCsvButton', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('downloads the list with its filters and saves the file under the API name', async () => {
    const api = stubApi({
      [`GET ${API_ROUTES.jobsExport}`]: () =>
        new Response('Job #\r\n', {
          headers: { 'Content-Disposition': 'attachment; filename="jobs-2026-11-19.csv"' },
        }),
    });
    const createObjectURL = vi.fn(() => 'blob:export');
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() }));
    const savedLinks: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      savedLinks.push(`${this.download} ${this.href}`);
    });
    const { user } = renderButton();

    await user.click(screen.getByRole('button', { name: /export csv/i }));

    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
    expect(savedLinks).toEqual(['jobs-2026-11-19.csv blob:export']);
    expect(api.requests[0]?.query.get('status')).toBe('completed');
    expect(api.requests[0]?.query.get('search')).toBe('oak');
  });

  it('shows the API error and saves nothing', async () => {
    stubApi({
      [`GET ${API_ROUTES.jobsExport}`]: () =>
        apiErrorResponse(503, 'CAPACITY_EXCEEDED', 'The demo is at capacity.'),
    });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click');
    const { user } = renderButton();

    await user.click(screen.getByRole('button', { name: /export csv/i }));

    expect(await screen.findByText('The demo is at capacity.')).toBeInTheDocument();
    expect(click).not.toHaveBeenCalled();
  });
});
