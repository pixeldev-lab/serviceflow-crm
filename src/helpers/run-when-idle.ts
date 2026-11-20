/**
 * Runs the callback when the browser is idle (at the latest after `timeoutMs`; a plain timeout
 * where `requestIdleCallback` is missing, e.g. Safari). Returns a cleanup that cancels it.
 */
export const runWhenIdle = (callback: VoidFunction, timeoutMs: number): VoidFunction => {
  if ('requestIdleCallback' in globalThis) {
    const handle = requestIdleCallback(callback, { timeout: timeoutMs });

    return () => {
      cancelIdleCallback(handle);
    };
  }

  const timeout = setTimeout(callback, timeoutMs);

  return () => {
    clearTimeout(timeout);
  };
};
