import { DatabaseSync } from 'node:sqlite';

import { describe, expect, it } from 'vitest';

import { containsSql, parseJsonArray } from './sql';
import { toPlaceholders } from './sql-list';

describe('containsSql', () => {
  const isMatch = (text: string, ...values: (string | null)[]) => {
    const placeholders = values.map((_, index) => `?${index + 2}`);
    const condition = containsSql(placeholders, '?1');
    const row = new DatabaseSync(':memory:')
      .prepare(`SELECT 1 AS found WHERE ${condition}`)
      .get(text, ...values);

    return row !== undefined;
  };

  it('finds the text anywhere in any of the values, upper and lower case alike', () => {
    expect(isMatch('OFFICE', 'Aaron Brennan', 'Riverside Office Park')).toBe(true);
    expect(isMatch('118', '1181')).toBe(true);
    expect(isMatch('office', 'Aaron Brennan', 'Seattle')).toBe(false);
  });

  it('takes LIKE wildcards literally', () => {
    expect(isMatch('50%_off\\', 'Spring 50%_off\\ sale')).toBe(true);
    expect(isMatch('%', 'Aaron Brennan')).toBe(false);
    expect(isMatch('a_ron', 'Aaron Brennan')).toBe(false);
  });

  it('skips missing values', () => {
    expect(isMatch('oak', null, 'Oak Lane')).toBe(true);
    expect(isMatch('oak', null)).toBe(false);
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
