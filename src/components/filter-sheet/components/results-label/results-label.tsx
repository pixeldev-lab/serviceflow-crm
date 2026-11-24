import { useState } from 'react';

import styles from './styles.module.css';
import type { ResultsLabelPropsInterface } from './types';

/** "Show 54 results" that keeps its last number while the next one loads. */
export const ResultsLabel = (props: ResultsLabelPropsInterface) => {
  const { count, isLoading } = props;
  const [lastCount, setLastCount] = useState(count);

  if (!isLoading && count !== lastCount) {
    setLastCount(count);
  }

  const shownCount = isLoading ? lastCount : count;

  if (shownCount === null) {
    return <span>Show results</span>;
  }

  return (
    <span className={isLoading ? styles.loading : undefined}>
      Show{' '}
      <span className={styles.count}>
        {/* A new key per number runs the animation again. */}
        <span key={shownCount} className={styles.value}>
          {shownCount}
        </span>
      </span>{' '}
      {shownCount === 1 ? 'result' : 'results'}
    </span>
  );
};
