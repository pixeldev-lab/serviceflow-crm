import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DotList } from './dot-list';

describe('DotList', () => {
  it('leaves out empty facts, so no dot is drawn for them', () => {
    const { container } = render(
      <DotList>
        {false}
        <span>office@oakwood.example</span>
        <span>(512) 555-0110</span>
      </DotList>,
    );

    expect(
      [...(container.firstElementChild?.children ?? [])].map((item) => item.textContent),
    ).toEqual(['office@oakwood.example', '(512) 555-0110']);
  });
});
