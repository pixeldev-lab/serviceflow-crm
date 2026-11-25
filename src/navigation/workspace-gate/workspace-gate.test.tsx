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
  const queryClient = createTestQueryClient();

  render(
    <App>
      <QueryClientProvider client={queryClient}>
        <WorkspaceGate>
          <Page />
        </WorkspaceGate>
      </QueryClientProvider>
    </App>,
  );

  return { user, queryClient };
};

const expired = () => apiErrorResponse(410, 'WORKSPACE_EXPIRED', 'Your demo data has expired.');

const getWorkspace = vi.fn<() => WorkspaceInterface | Response | Promise<WorkspaceInterface>>();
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
  const view = renderGate();

  await screen.findByText('First copy');
  await view.user.click(screen.getByRole('button', { name: 'Save' }));
  await screen.findByText('Your demo data has expired');

  return view;
};

/** Announces a reset as another tab does; resolves once the tabs have got it. */
const announceReset = async (workspace: WorkspaceInterface) => {
  const sender = new BroadcastChannel(CHANNEL_NAME);
  // Opened after the app's channel, so it is told after it.
  const witness = new BroadcastChannel(CHANNEL_NAME);
  const isDelivered = new Promise((resolve) => {
    witness.onmessage = resolve;
  });

  sender.postMessage(workspace);
  await act(async () => {
    await isDelivered;
  });
  sender.close();
  witness.close();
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
    expect(screen.queryByText('Are you sure?')).not.toBeInTheDocument();
    expect(document.querySelector('.ant-message-notice')).toBeNull();
    // Nothing asked for a new workspace on its own.
    expect(api.find('GET', '/api/workspace')).toHaveLength(1);
  });

  it('starts again on the dashboard with fresh data', async () => {
    const { user } = await expire();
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
    const { user } = await expire();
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
    const { user } = renderGate();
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

  it('follows a reset made while the workspace was loading', async () => {
    let answer: (workspace: WorkspaceInterface) => void = () => undefined;
    getWorkspace.mockReturnValueOnce(
      new Promise<WorkspaceInterface>((resolve) => (answer = resolve)),
    );
    const { queryClient } = renderGate();
    const reset = toWorkspace('ws_1', '2026-11-24T20:00:00Z');

    await announceReset(reset);
    await announceReset(toWorkspace('ws_other', '2026-11-24T21:00:00Z'));
    await act(async () => answer(toWorkspace('ws_1')));

    expect(await screen.findByText('First copy')).toBeInTheDocument();
    expect(queryClient.getQueryData(['workspace'])).toEqual(reset);
  });

  it('follows a reset made while it starts again', async () => {
    const { user, queryClient } = await expire();
    const reset = toWorkspace('ws_2', '2026-11-24T20:00:00Z');
    let open: VoidFunction = () => undefined;
    vi.mocked(openDashboard).mockReturnValueOnce(new Promise<void>((resolve) => (open = resolve)));
    getWorkspace.mockReturnValue(toWorkspace('ws_2'));

    await user.click(screen.getByRole('button', { name: 'Start again' }));
    await waitFor(() => {
      expect(openDashboard).toHaveBeenCalledOnce();
    });
    await announceReset(reset);
    await act(async () => open());

    expect(await screen.findByRole('heading', { name: 'Page' })).toBeInTheDocument();
    expect(queryClient.getQueryData(['workspace'])).toEqual(reset);
  });

  it('tells other tabs about a reset', async () => {
    const { user } = renderGate();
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
