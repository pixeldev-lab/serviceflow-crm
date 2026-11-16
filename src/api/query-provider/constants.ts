import { lazy } from 'react';

/** Defined only in dev, so the devtools chunk is not even emitted in production builds. */
export const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((module) => ({
        default: module.ReactQueryDevtools,
      })),
    )
  : null;
