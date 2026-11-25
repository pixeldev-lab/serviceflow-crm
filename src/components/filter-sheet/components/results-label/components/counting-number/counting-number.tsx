import { useEffect, useRef, useState } from 'react';

import { prefersReducedMotion } from '@/helpers';

import { COUNT_DURATION_MS } from './constants';
import { getCountAt } from './helpers';
import type { CountingNumberPropsInterface } from './types';

/** A number that quickly counts from the one on screen to its new value. */
export const CountingNumber = (props: CountingNumberPropsInterface) => {
  const { value } = props;
  const [shownValue, setShownValue] = useState(value);
  // A value that changes while counting goes on from the number on screen.
  const shownValueRef = useRef(value);

  useEffect(() => {
    const from = shownValueRef.current;

    if (from === value) {
      return undefined;
    }

    const duration = prefersReducedMotion() ? 0 : COUNT_DURATION_MS;
    const startedAt = performance.now();
    let frame = 0;

    const showNext = (now: number) => {
      const elapsed = now - startedAt;
      const next = elapsed >= duration ? value : getCountAt(from, value, elapsed);
      shownValueRef.current = next;
      setShownValue(next);

      if (next !== value) {
        frame = requestAnimationFrame(showNext);
      }
    };

    frame = requestAnimationFrame(showNext);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [value]);

  // Screen readers get only the final number.
  return (
    <>
      <span aria-hidden="true">{shownValue}</span>
      <span className="visually-hidden">{value}</span>
    </>
  );
};
