/** Lets Excel detect UTF-8; other spreadsheet apps ignore it. */
export const CSV_BOM = '﻿';

/** RFC 4180 line break. */
export const CSV_LINE_BREAK = '\r\n';

/** Upper bound of one export; a demo workspace has about 200 rows per list. */
export const EXPORT_MAX_ROWS = 1000;

/** A text cell starting with one of these is run as a formula by spreadsheet apps. */
export const FORMULA_PREFIXES = ['=', '+', '-', '@', '\t', '\r'];

export const PLAIN_NUMBER_PATTERN = /^-?\d+(\.\d+)?$/;

export const QUOTED_CHARACTERS_PATTERN = /[",\r\n]/;
