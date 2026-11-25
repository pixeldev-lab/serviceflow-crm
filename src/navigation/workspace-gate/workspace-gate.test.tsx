import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { App } from 'antd';
import { WORKSPACE_ID_HEADER } from '@shared/constants';
import type { WorkspaceInterface } from '@shared/types';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useResetWorkspaceMutation } from '@/api';
import { apiRequest } from '@/api/client';
import { useToast } from '@/hooks';
import { apiErrorResponse, createTestQueryClient, stubApi } from '@/testing';

import { openDashboard } from '../router';
import { WorkspaceGate } from './workspace-gate';

vi.mock('../router', () => ({ openDashboard: vi.fn(async () => undefined) }));

const CHANNEL_NAME = 'serviceflow:workspace';

const toWorkspace = (id: string, createdAt = '2026-11-24T10:00:00Z'): WorkspaceInterface => ({
  id,
  createdAt,
  isNew: false,
});

/** Stands for the app: one query, one action and a confirm dialog. */
const Page = () => {
  const { modal } = App.useApp();
  const toast = useToast();
  const { mutate: reset } = useResetWorkspaceMutation();
  const { data } = useQuery({
    queryKey: ['team'],
    queryFn: () => apiRequest<string>('/api/team'),
  });

  const handleSave = () => {
    void modal.confirm({ title: 'Are you sure?' });
    apiRequest('/api/clients', { method: 'POST', body: {} }).catch(toast.error);
    apiRequest('/api/jobs').catch(toast.error);
  };

  return (
    <main>
      <h1 tabIndex={-1}>Page</h1>
      <p>{data}</p>
      <button type="button" onClick={handleSave}>
        Save
      </button>
      <button type="button" onClick={() => reset()}>
        Reset
      </button>
    </main>
  );
};

const renderGate = () => {
  const user = userEvent.setup();

  render(
    <App>
      <QueryClientProvider client={createTestQueryClient()}>
        <WorkspaceGate>
          <Page />
        </WorkspaceGate>
      </QueryClientProvider>
    </App>,
  );

  return user;
};

const expired = () => apiErrorResponse(410, 'WORKSPACE_EXPIRED', 'Your demo data has expired.');

const getWorkspace = vi.fn<() => WorkspaceInterface | Response>();
const getTeam = vi.fn<() => string | Response>();
let api = stubApi({});

beforeEach(() => {
  vi.mocked(openDashboard).mockClear();
  getWorkspace.mockReset().mockReturnValue(toWorkspace('ws_1'));
  getTeam.mockReset().mockReturnValue('First copy');
  api = stubApi({
    'GET /api/workspace': getWorkspace,
    'GET /api/team': getTeam,
    'POST /api/clients': expired,
    'GET /api/jobs': expired,
    'POST /api/workspace/reset': () => toWorkspace('ws_1', '2026-11-24T20:00:00Z'),
  });
});

const expire = async () => {
  const user = renderGate();

  await screen.findByText('First copy');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  await screen.findByText('Your demo data has expired');

  return user;
};

describe('WorkspaceGate', () => {
  it('sends the workspace id with every request of the page', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderGate();

    await screen.findByText('First copy');
    expect(fetchSpy).toHaveBeenLastCalledWith(
      '/api/team',
      expect.objectContaining({ headers: { [WORKSPACE_ID_HEADER]: 'ws_1' } }),
    );
  });

  it('replaces the app, its dialogs and toasts with one screen', async () => {
    await expire();

    expect(screen.queryByRole('heading', { name: 'Page' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start again' })).toHaveFocus();
    expect(
      screen.getByText(/Demo data is kept for 24 hours\. Start again with fresh clients/),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByText('Are you sure?')).not.toBeInTheDocument();
    });
    expect(document.querySelector('.ant-message-notice')).toBeNull();
    // Nothing asked for a new workspace on its own.
    expect(api.find('GET', '/api/workspace')).toHaveLength(1);
  });

  it('starts again on the dashboard with fresh data', async () => {
    const user = await expire();
    getWorkspace.mockReturnValue(toWorkspace('ws_2'));
    getTeam.mockReturnValue('Second copy');

    await user.click(screen.getByRole('button', { name: 'Start again' }));

    expect(await screen.findByText('Second copy')).toBeInTheDocument();
    expect(screen.queryByText('First copy')).not.toBeInTheDocument();
    expect(openDashboard).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Page' })).toHaveFocus();
    });
  });

  it('says why a new copy could not be made and lets the visitor try again', async () => {
    const user = await expire();
    getWorkspace.mockReturnValue(apiErrorResponse(429, 'RATE_LIMITED', 'Too many requests.'));

    await user.click(screen.getByRole('button', { name: 'Start again' }));

    expect(await screen.findByText('Too many requests')).toBeInTheDocument();
    expect(openDashboard).not.toHaveBeenCalled();

    getWorkspace.mockReturnValue(toWorkspace('ws_2'));
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    expect(await screen.findByRole('heading', { name: 'Page' })).toBeInTheDocument();
  });

  it('ignores a late answer to a request of the earlier workspace', async () => {
    let answer: (response: Response) => void = () => undefined;
    getTeam.mockImplementationOnce(
      () => new Promise<Response>((resolve) => (answer = resolve)) as unknown as Response,
    );
    const user = renderGate();
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    await screen.findByText('Your demo data has expired');
    getWorkspace.mockReturnValue(toWorkspace('ws_2'));
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    await screen.findByText('First copy');

    await act(async () => answer(expired()));

    expect(screen.getByRole('heading', { name: 'Page' })).toBeInTheDocument();
  });

  it('follows a reset of the same workspace in another tab', async () => {
    renderGate();
    await screen.findByText('First copy');
    getTeam.mockReturnValue('After the reset');
    const otherTab = new BroadcastChannel(CHANNEL_NAME);

    otherTab.postMessage(toWorkspace('ws_other'));
    otherTab.postMessage(toWorkspace('ws_1', '2026-11-24T20:00:00Z'));

    expect(await screen.findByText('After the reset')).toBeInTheDocument();
    expect(api.find('GET', '/api/team')).toHaveLength(2);
    otherTab.close();
  });

  it('tells other tabs about a reset', async () => {
    const user = renderGate();
    await screen.findByText('First copy');
    const otherTab = new BroadcastChannel(CHANNEL_NAME);
    const received = new Promise((resolve) => {
      otherTab.onmessage = (event) => resolve(event.data);
    });

    await user.click(screen.getByRole('button', { name: 'Reset' }));

    expect(await received).toEqual(toWorkspace('ws_1', '2026-11-24T20:00:00Z'));
    otherTab.close();
  });
});
