import type { SearchResultsInterface } from '@shared/types';
import { screen, waitFor, within } from '@testing-library/react';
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

const renderPalette = () =>
  renderPage(
    <ThemeProvider>
      <CommandPalette />
    </ThemeProvider>,
    { path: '/schedule', url: '/schedule?date=2026-11-18' },
  );

const getDialog = () => screen.getAllByRole('dialog').at(-1) as HTMLElement;

/** The dialog chunk is lazy: wait for it after the first opening. */
const findDialog = async () => (await screen.findAllByRole('dialog')).at(-1) as HTMLElement;

describe('CommandPalette', () => {
  beforeEach(() => {
    document.title = 'Schedule · ServiceFlow';
  });

  afterEach(() => {
    document.title = '';
  });

  it('opens with Ctrl+K and lists actions and pages; typing filters them', async () => {
    stubApi({ 'GET /api/search': () => EMPTY_RESULTS });
    const { user, router } = renderPalette();

    await user.keyboard('{Control>}k{/Control}');

    const dialog = await findDialog();
    expect(dialog).toHaveAccessibleName('Search and commands');
    expect(within(dialog).getByRole('group', { name: 'Actions' })).toBeInTheDocument();
    expect(within(dialog).getByRole('option', { name: 'New job' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    const input = within(dialog).getByRole('combobox');
    await user.type(input, 'i');

    expect(
      within(dialog).getByText('Type at least 2 characters', { exact: false }),
    ).toBeInTheDocument();

    await user.type(input, 'nv');

    expect(
      within(dialog)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Invoices']);
    expect(
      await within(dialog).findByText('No clients, jobs or invoices match', { exact: false }),
    ).toBeInTheDocument();

    await user.keyboard('{Enter}');

    expect(router.state.location.pathname).toBe('/invoices');
  });

  it('starts empty when reopened, even before the close animation ends', async () => {
    stubApi({ 'GET /api/search': () => EMPTY_RESULTS });
    const { user } = renderPalette();

    await user.keyboard('{Control>}k{/Control}');
    await user.type(within(await findDialog()).getByRole('combobox'), 'inv');
    await user.click(within(getDialog()).getByRole('button', { name: 'Close search' }));

    expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );

    await user.keyboard('{Control>}k{/Control}');

    expect(within(getDialog()).getByRole('combobox')).toHaveValue('');
    expect(within(getDialog()).getByRole('option', { name: 'New job' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('searches records and opens "See all" with the search in the list URL', async () => {
    const api = stubApi({ 'GET /api/search': () => RESULTS });
    const { user, router } = renderPalette();

    await user.click(screen.getByRole('button', { name: 'Search' }));
    await findDialog();
    await user.type(within(getDialog()).getByRole('combobox'), 'brenn');

    const jobs = await within(getDialog()).findByRole('group', { name: 'Jobs' });
    expect(within(jobs).getAllByRole('option')).toHaveLength(6);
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

    // "job" also matches the "New job" action and the Jobs page, which come first.
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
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
