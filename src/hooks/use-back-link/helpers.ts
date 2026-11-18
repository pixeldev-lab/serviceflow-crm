import { MAX_ORIGIN_DEPTH } from './constants';
import type { BackLinkOriginInterface, BackLinkStateInterface } from './types';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Reads route state written by `useOriginState`; anything else (or too deep) is dropped. */
export const toBackLinkState = (value: unknown, depth = 0): BackLinkStateInterface | undefined => {
  if (depth >= MAX_ORIGIN_DEPTH || !isRecord(value) || !isRecord(value.from)) {
    return undefined;
  }

  const { path, label, state } = value.from;

  // Only in-app paths: never navigate to another origin from history state.
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) {
    return undefined;
  }

  if (typeof label !== 'string' || !label) {
    return undefined;
  }

  const from: BackLinkOriginInterface = { path, label };
  const nestedState = toBackLinkState(state, depth + 1);

  if (nestedState) {
    from.state = nestedState;
  }

  return { from };
};
