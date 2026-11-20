import type { SearchResultsInterface } from '@shared/types';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { apiErrorResponse, createJobListItem, renderPage, stubApi } from '@/testing';
import { ThemeProvider } from '@/theme';

import { CommandPalette } from './command-palette';

const JOBS = Array.from({ length: 5 }, (_, index) =>
  createJobListItem({ id: `job_${1180 + index}`, number: 1180 + index, title: `Job ${index}` }),
);

const RESULTS: SearchResultsInterface = {
  clients: { items: [], total: 0 },
  jobs: { items: JOBS, total: 23 },
  invoices: { items: [], total: 0 },
};

const EMPTY_RESULTS: SearchResultsInterface = {
  clients: { items: [], total: 0 },
  jobs: { items: [], total: 0 },
  invoices: { items: [], total: 0 },
};

const renderPalette = (isCompact = false) =>
  renderPage(
    <ThemeProvider>
      <CommandPalette isCompact={isCompact} />
    </ThemeProvider>,
    { path: '/schedule', url: '/schedule?date=2026-11-18' },
  );

const getDialog = () => screen.getAllByRole('dialog').at(-1) as HTMLElement;

/** The dialog chunk is lazy: wait for it after the first opening. */
const findDialog = async () => (await screen.findAllByRole('dialog')).at(-1) as HTMLElement;

const getTrigger = () => screen.getByRole('button', { name: 'Search' });

describe('CommandPalette', () => {
  beforeEach(() => {
    document.title = 'Schedule · ServiceFlow';
  });

  afterEach(() => {
    document.title = '';
  });

  it('opens with Ctrl+K as a bare search field and shows results only for a search', async () => {
    const api = stubApi({ 'GET /api/search': () => EMPTY_RESULTS });
    const { user } = renderPalette();

    await user.keyboard('{Control>}k{/Control}');

    const dialog = await findDialog();
    const input = within(dialog).getByRole('combobox');
    expect(dialog).toHaveAccessibleName('Search');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(within(dialog).queryByRole('listbox')).not.toBeInTheDocument();
    // Desktop closes with Escape or a click outside.
    expect(within(dialog).queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();

    await user.type(input, 'i');

    expect(within(dialog).queryByRole('listbox')).not.toBeInTheDocument();

    await user.type(input, 'nv');

    expect(await within(dialog).findByText('No matches for “inv”')).toBeInTheDocument();
    expect(api.find('GET', '/api/search').map((request) => request.query.get('search'))).toEqual([
      'inv',
    ]);
  });

  it('starts empty when reopened, even before the close animation ends', async () => {
    stubApi({ 'GET /api/search': () => EMPTY_RESULTS });
    const { user } = renderPalette();

    await user.keyboard('{Control>}k{/Control}');
    await user.type(within(await findDialog()).getByRole('combobox'), 'inv');
    await user.keyboard('{Escape}');

    expect(getTrigger()).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{Control>}k{/Control}');

    expect(within(getDialog()).getByRole('combobox')).toHaveValue('');
    expect(within(getDialog()).queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('searches records and opens "See all" with the search in the list URL', async () => {
    const api = stubApi({ 'GET /api/search': () => RESULTS });
    const { user, router } = renderPalette();

    await user.click(getTrigger());
    await findDialog();
    await user.type(within(getDialog()).getByRole('combobox'), 'brenn');

    const jobs = await within(getDialog()).findByRole('group', { name: 'Jobs' });
    expect(within(jobs).getAllByRole('option')).toHaveLength(6);
    // Screen readers: the title is the name, the client, date and status the description.
    const job = within(jobs).getByRole('option', { name: '#1180 · Job 0' });
    expect(job).toHaveAccessibleDescription('Aaron Brennan · Wed, Nov 18 Scheduled');
    // Desktop rows put the title and description on one line, so all groups fit.
    expect(job.className).toMatch(/single-?line/i);
    const seeAll = within(jobs).getByRole('option', { name: 'See all 23 jobs' });
    expect(seeAll).not.toHaveAttribute('aria-describedby');
    expect(seeAll.className).toMatch(/link/);
    expect(api.find('GET', '/api/search').at(-1)?.query.get('search')).toBe('brenn');

    await user.click(within(jobs).getByRole('option', { name: 'See all 23 jobs' }));

    expect(router.state.location.pathname).toBe('/jobs');
    expect(router.state.location.search).toBe('?search=brenn');
  });

  it('moves with the arrows and opens a record with the current page as its origin', async () => {
    stubApi({ 'GET /api/search': () => RESULTS });
    const { user, router } = renderPalette();

    await user.keyboard('{Control>}k{/Control}');
    await findDialog();
    const input = within(getDialog()).getByRole('combobox');
    await user.type(input, 'job');
    await within(getDialog()).findByRole('group', { name: 'Jobs' });

    await user.keyboard('{ArrowDown}');
    const active = within(getDialog()).getByRole('option', { selected: true });
    expect(input).toHaveAttribute('aria-activedescendant', active.id);
    expect(active).toHaveTextContent('#1181 · Job 1');

    await user.keyboard('{ArrowUp}{Enter}');

    expect(router.state.location.pathname).toBe('/jobs/job_1180');
    expect(router.state.location.state).toEqual({
      from: { path: '/schedule?date=2026-11-18', label: 'Schedule' },
    });
  });

  it('opens the first record when Enter is pressed before the results arrive', async () => {
    let respond: (value: SearchResultsInterface) => void = () => undefined;
    const api = stubApi({
      'GET /api/search': () =>
        new Promise<SearchResultsInterface>((resolve) => {
          respond = resolve;
        }),
    });
    const { user, router } = renderPalette();

    await user.keyboard('{Control>}k{/Control}');
    await findDialog();
    await user.type(within(getDialog()).getByRole('combobox'), '#1180{Enter}');

    expect(router.state.location.pathname).toBe('/schedule');

    await waitFor(() => expect(api.find('GET', '/api/search')).toHaveLength(1));
    respond(RESULTS);

    await waitFor(() => expect(router.state.location.pathname).toBe('/jobs/job_1180'));
  });

  it('shows no matches and an error with retry', async () => {
    let isFailing = true;
    stubApi({
      'GET /api/search': (request) => {
        if (request.query.get('search') === 'zqx') return EMPTY_RESULTS;
        return isFailing
          ? apiErrorResponse(500, 'INTERNAL_ERROR', 'Something went wrong.')
          : EMPTY_RESULTS;
      },
    });
    const { user } = renderPalette();

    await user.keyboard('{Control>}k{/Control}');
    await findDialog();
    const input = within(getDialog()).getByRole('combobox');
    await user.type(input, 'zqx');

    expect(await within(getDialog()).findByText('No matches for “zqx”')).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'brenn');
    const retry = await within(getDialog()).findByRole('button', { name: /Try again/ });

    isFailing = false;
    await user.click(retry);

    expect(await within(getDialog()).findByText('No matches for “brenn”')).toBeInTheDocument();
  });
});

describe('CommandPalette on phones', () => {
  // The overlay makes the app's root inert while it is open.
  let appRoot: HTMLDivElement;

  beforeEach(() => {
    appRoot = document.createElement('div');
    appRoot.id = 'root';
    document.body.append(appRoot);
  });

  afterEach(() => {
    appRoot.remove();
  });

  /** Opens once and closes, so the dialog chunk is loaded (as after the idle preload). */
  const loadDialog = async (user: UserEvent) => {
    await user.click(getTrigger());
    await user.click(within(await findDialog()).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(getTrigger()).toHaveFocus());
  };

  it('opens as a search bar with the field focused inside the tap', async () => {
    stubApi({ 'GET /api/search': () => RESULTS });
    const { user } = renderPalette(true);
    await loadDialog(user);

    // Synchronous on purpose: iOS shows the keyboard only for focus inside the tap handler.
    fireEvent.click(getTrigger());

    const dialog = getDialog();
    const input = within(dialog).getByRole('combobox');
    expect(input).toHaveFocus();
    expect(dialog).toHaveAccessibleName('Search');
    expect(appRoot).toHaveAttribute('inert');
    expect(document.body.style.overflow).toBe('hidden');
    // Only the bar until there are results.
    expect(within(dialog).queryByRole('listbox')).not.toBeInTheDocument();

    await user.type(input, 'brenn');

    const jobs = await within(dialog).findByRole('group', { name: 'Jobs' });
    // Phones keep two lines per row (narrow screen).
    expect(within(jobs).getAllByRole('option')[0]?.className).not.toMatch(/single-?line/i);
  });

  it.each([
    [
      'Cancel',
      (user: UserEvent) => user.click(within(getDialog()).getByRole('button', { name: 'Cancel' })),
    ],
    // The dimmed page under the bar (decorative, so found by position).
    [
      'a tap on the page',
      (user: UserEvent) => user.click(getDialog().firstElementChild as Element),
    ],
    ['Escape', (user: UserEvent) => user.keyboard('{Escape}')],
    ['the shortcut', (user: UserEvent) => user.keyboard('{Control>}k{/Control}')],
  ])('closes with %s and gives the page back', async (_, close) => {
    stubApi({ 'GET /api/search': () => RESULTS });
    const { user } = renderPalette(true);

    await user.click(getTrigger());
    await findDialog();
    await close(user);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(appRoot).not.toHaveAttribute('inert');
    expect(document.body.style.overflow).toBe('');
    await waitFor(() => expect(getTrigger()).toHaveFocus());
  });
});
