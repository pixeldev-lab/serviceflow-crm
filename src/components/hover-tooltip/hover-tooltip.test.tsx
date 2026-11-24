import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { mockCanHover } from '@/testing';

import { HoverTooltip } from './hover-tooltip';

const renderTooltip = () => {
  render(
    <HoverTooltip title="Switch to light theme" mouseEnterDelay={0}>
      <button type="button" aria-label="Switch to light theme" />
    </HoverTooltip>,
  );

  return screen.getByRole('button', { name: 'Switch to light theme' });
};

describe('HoverTooltip', () => {
  it('shows the tooltip on hover when the pointer can hover', async () => {
    mockCanHover(true);
    const button = renderTooltip();

    await userEvent.hover(button);

    expect(await screen.findByRole('tooltip')).toHaveTextContent('Switch to light theme');
  });

  it('never opens on a touch screen, where a tap would leave it open', async () => {
    mockCanHover(false);
    const button = renderTooltip();

    await userEvent.hover(button);
    await userEvent.click(button);

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
