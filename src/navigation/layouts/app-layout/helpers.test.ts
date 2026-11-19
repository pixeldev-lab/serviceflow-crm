import type { Location } from 'react-router';
import { describe, expect, it } from 'vitest';

import { getScrollRestorationKey } from './helpers';

const createLocation = (key: string, pathname: string, search = ''): Location => ({
  key,
  pathname,
  search,
  hash: '',
  state: null,
});

describe('getScrollRestorationKey', () => {
  it('keys the first entry of a page load by its URL', () => {
    expect(getScrollRestorationKey(createLocation('default', '/team'), [])).toBe('/team');
    expect(getScrollRestorationKey(createLocation('default', '/jobs', '?status=new'), [])).toBe(
      '/jobs?status=new',
    );
  });

  it('gives pages opened by URL in the same tab different keys', () => {
    const dashboard = getScrollRestorationKey(createLocation('default', '/'), []);
    const team = getScrollRestorationKey(createLocation('default', '/team'), []);

    expect(dashboard).not.toBe(team);
  });

  it('keeps the history key for in-app navigations', () => {
    expect(getScrollRestorationKey(createLocation('x7k2p1', '/team'), [])).toBe('x7k2p1');
  });
});
