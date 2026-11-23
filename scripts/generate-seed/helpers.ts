import { INSERT_CHUNK_SIZE, MINUTES_PER_DAY, WORKING_DAYS_PER_WEEK } from './constants.ts';
import type {
  GeneratorType,
  KeyGetterType,
  RandomInterface,
  SqlRowType,
  SqlValueType,
} from './types.ts';

/** Deterministic PRNG (mulberry32), so the template is identical on every run. */
export const createRandom = (seed: number): RandomInterface => {
  let state = seed >>> 0;

  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };

  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));

  const pick = <T>(items: readonly T[]): T => {
    const item = items[int(0, items.length - 1)];

    if (item === undefined) {
      throw new Error('Cannot pick from an empty list');
    }

    return item;
  };

  const pickMany = <T>(items: readonly T[], count: number): T[] => {
    const pool = [...items];
    const result: T[] = [];

    while (result.length < count && pool.length > 0) {
      const [item] = pool.splice(int(0, pool.length - 1), 1);

      if (item !== undefined) {
        result.push(item);
      }
    }

    return result;
  };

  return { next, int, chance: (probability) => next() < probability, pick, pickMany };
};

export const padNumber = (value: number, length: number): string =>
  String(value).padStart(length, '0');

export const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '');

export const formatPhone = (lineNumber: number): string => `(512) 555-${padNumber(lineNumber, 4)}`;

/**
 * Date of a working-day offset (0 = today, even on a weekend), as the Worker computes it when a
 * workspace is cloned on `today`.
 */
export const getWorkingDate = (today: Date, day: number): Date => {
  const weekday = (today.getUTCDay() + 6) % 7;

  if (day === 0) {
    return today;
  }

  // Seen from a weekend, the previous working day is Friday and the next one is Monday.
  const workingDay = Math.min(weekday, day > 0 ? 4 : 5) + day;
  const week = Math.floor(workingDay / WORKING_DAYS_PER_WEEK);
  const calendarDays = week * 7 + (workingDay - week * WORKING_DAYS_PER_WEEK) - weekday;

  return new Date(today.getTime() + calendarDays * MINUTES_PER_DAY * 60_000);
};

export const getStartOfTodayUtc = (): Date => {
  const now = new Date();

  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

export const parseTime = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);

  return hours * 60 + minutes;
};

export const formatTime = (minutesOfDay: number): string =>
  `${padNumber(Math.floor(minutesOfDay / 60), 2)}:${padNumber(minutesOfDay % 60, 2)}`;

const toSqlValue = (value: SqlValueType): string => {
  if (value === null) {
    return 'NULL';
  }

  if (typeof value === 'number') {
    return String(value);
  }

  return `'${value.replaceAll("'", "''")}'`;
};

export const buildInsertStatements = (table: string, rows: SqlRowType[]): string[] => {
  const [firstRow] = rows;

  if (!firstRow) {
    return [];
  }

  const columns = Object.keys(firstRow);
  const statements: string[] = [];

  for (let index = 0; index < rows.length; index += INSERT_CHUNK_SIZE) {
    const values = rows
      .slice(index, index + INSERT_CHUNK_SIZE)
      .map((row) => `  (${columns.map((column) => toSqlValue(row[column] ?? null)).join(', ')})`)
      .join(',\n');

    statements.push(`INSERT INTO ${table} (${columns.join(', ')}) VALUES\n${values};`);
  }

  return statements;
};

/** Calls `generate` until the key of its value is not in `used`, then remembers the key. */
export const generateUniqueBy = <T, K>(
  used: Set<K>,
  generate: GeneratorType<T>,
  getKey: KeyGetterType<T, K>,
): T => {
  for (let attempt = 0; attempt < 1_000; attempt += 1) {
    const value = generate();
    const key = getKey(value);

    if (!used.has(key)) {
      used.add(key);

      return value;
    }
  }

  throw new Error('Could not generate a unique value');
};

export const generateUnique = <T>(used: Set<T>, generate: GeneratorType<T>): T =>
  generateUniqueBy(used, generate, (value) => value);
