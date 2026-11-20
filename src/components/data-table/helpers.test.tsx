import { afterEach, describe, expect, it, vi } from 'vitest';

import { MIN_BODY_HEIGHT } from './constants';
import { getBodyHeight } from './helpers';

/** Table wrapper at `top` with a header and pagination of the given heights. */
const createWrapper = (top: number, headerHeight: number, paginationHeight: number) => {
  const wrapper = document.createElement('div');
  const header = document.createElement('div');
  const pagination = document.createElement('div');

  header.className = 'ant-table-header';
  pagination.className = 'ant-table-pagination';
  header.style.margin = '0';
  pagination.style.margin = '0';
  wrapper.append(header, pagination);
  document.body.append(wrapper);
  vi.spyOn(wrapper, 'getBoundingClientRect').mockReturnValue({ top } as DOMRect);
  vi.spyOn(header, 'offsetHeight', 'get').mockReturnValue(headerHeight);
  vi.spyOn(pagination, 'offsetHeight', 'get').mockReturnValue(paginationHeight);

  return wrapper;
};

describe('getBodyHeight', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('fills the window down to the bottom offset', () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(800);

    expect(getBodyHeight(createWrapper(280, 55, 36), 48)).toBe(381);
  });

  it('keeps pagination in a 700 px window below the tallest toolbar', () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(700);
    // Invoices list: summary cards and toolbar put the table at 400 px.
    const bodyHeight = getBodyHeight(createWrapper(400, 55, 52), 48);

    expect(bodyHeight).toBe(145);
    expect(400 + 55 + bodyHeight + 52).toBeLessThanOrEqual(700);
  });

  it('never goes below the minimum in very short windows', () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(500);

    expect(getBodyHeight(createWrapper(400, 55, 52), 48)).toBe(MIN_BODY_HEIGHT);
  });
});
