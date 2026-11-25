import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { mockCanHover } from '@/testing';

import { SearchInput } from './search-input';

const DESCRIPTION = 'Search by name or city';

const renderSearch = () => {
  render(
    <SearchInput value="" onSearch={vi.fn()} label="Search clients" description={DESCRIPTION} />,
  );

  return screen.getByRole('textbox', { name: 'Search clients' });
};

describe('SearchInput', () => {
  beforeEach(() => {
    mockCanHover(true);
  });

  it('has the short placeholder and explains the search on hover', async () => {
    expect(renderSearch()).toHaveAttribute('placeholder', 'Search');

    await userEvent.hover(screen.getByRole('button', { name: DESCRIPTION }));

    expect(await screen.findByRole('tooltip')).toHaveTextContent(DESCRIPTION);
  });

  it('explains the search on keyboard focus', async () => {
    renderSearch();

    await userEvent.tab();
    await userEvent.tab();

    expect(screen.getByRole('button', { name: DESCRIPTION })).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent(DESCRIPTION);
  });

  it('keeps the focus on the icon when it is clicked', async () => {
    renderSearch();

    const help = screen.getByRole('button', { name: DESCRIPTION });
    await userEvent.click(help);

    expect(help).toHaveFocus();
  });

  it('gives the place of the icon to the clear button while there is text', async () => {
    const search = renderSearch();

    await userEvent.type(search, 'oak');

    expect(search).toHaveFocus();
    expect(screen.queryByRole('button', { name: DESCRIPTION })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /clear/i }));

    expect(search).toHaveValue('');
    expect(search).toHaveFocus();
    expect(screen.getByRole('button', { name: DESCRIPTION })).toBeVisible();
  });

  it('takes no more text than a search uses', async () => {
    const search = renderSearch();

    await userEvent.click(search);
    await userEvent.paste('x'.repeat(150));

    expect(search).toHaveValue('x'.repeat(100));
  });

  it('has no icon on touch screens, where nothing could open the tooltip', () => {
    mockCanHover(false);

    expect(renderSearch()).toHaveAttribute('placeholder', 'Search');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
