import { useEffect, useState } from 'react';

const DEFAULT_DELAY_MS = 300;

/** Returns `value` after it stops changing for `delayMs`, e.g. for search inputs. */
export const useDebouncedValue = <ValueType>(value: ValueType, delayMs = DEFAULT_DELAY_MS) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [value, delayMs]);

  return debouncedValue;
};
