import { describe, expect, it } from 'vitest';

import { parseJsonArray, toLikePattern } from './sql';
import { toPlaceholders } from './sql-list';

describe('toLikePattern', () => {
  it('escapes LIKE wildcards so they match literally', () => {
    expect(toLikePattern('50%_off\\')).toBe('%50\\%\\_off\\\\%');
  });
});

describe('toPlaceholders', () => {
  it('numbers placeholders from the start index', () => {
    expect(toPlaceholders(3, 2)).toBe('?2, ?3, ?4');
  });
});

describe('parseJsonArray', () => {
  it('returns an empty array for JSON that is not an array', () => {
    expect(parseJsonArray('["a","b"]')).toEqual(['a', 'b']);
    expect(parseJsonArray('{"a":1}')).toEqual([]);
  });
});
