// The Worker project has no Node types (they would clash with the Workers runtime types).
// SQLite-backed service tests run in Node and need only these two modules.

/** Node's built-in SQLite driver, as far as the tests use it. */
declare module 'node:sqlite' {
  type SqlValueType = string | number | bigint | null | Uint8Array;

  interface StatementSync {
    all(...params: SqlValueType[]): unknown[];
    get(...params: SqlValueType[]): unknown;
    run(...params: SqlValueType[]): { changes: number | bigint };
  }

  export class DatabaseSync {
    constructor(path: string);
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
  }
}

/** A migration's SQL text (Vite `?raw` import). */
declare module '*.sql?raw' {
  const sql: string;
  // Vite's `?raw` modules have a default export only.
  // eslint-disable-next-line no-restricted-syntax
  export default sql;
}
