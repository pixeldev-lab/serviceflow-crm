import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { WrappableEmail } from './wrappable-email';

describe('WrappableEmail', () => {
  it('shows the whole email with break points after "@" and before the dots', () => {
    const { container } = render(
      <span>
        <WrappableEmail email="andrew.kowalski@mail.example" />
      </span>,
    );

    expect(container.textContent).toBe('andrew.kowalski@mail.example');
    expect(container.firstElementChild?.innerHTML).toBe(
      'andrew<wbr>.kowalski@<wbr>mail<wbr>.example',
    );
  });
});
