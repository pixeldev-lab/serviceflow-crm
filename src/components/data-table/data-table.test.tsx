import { render } from '@testing-library/react';
import { useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { DataTable } from './data-table';
import { getBodyHeight } from './helpers';

vi.mock('./helpers', () => ({ getBodyHeight: vi.fn() }));

describe('DataTable', () => {
  it('fits the window before the first paint', () => {
    const steps: string[] = [];

    vi.mocked(getBodyHeight).mockImplementation(() => {
      steps.push('measure');

      return 464;
    });

    const PassiveEffect = () => {
      // Passive effects run after paint; a child's come before those of the table around it.
      useEffect(() => {
        steps.push('passive effect');
      }, []);

      return null;
    };

    const { container } = render(
      <DataTable
        rowKey="id"
        minWidth={600}
        columns={[{ key: 'name', title: <PassiveEffect /> }]}
        dataSource={[{ id: 'a' }]}
        pagination={false}
      />,
    );

    expect(steps[0]).toBe('measure');
    expect(steps).toContain('passive effect');
    expect(container.querySelector<HTMLElement>('.ant-table-body')?.style.maxHeight).toBe('464px');
  });
});
