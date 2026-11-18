import type { MouseEvent } from 'react';

import styles from './styles.module.css';
import type { SkipLinkPropsInterface } from './types';

/** First Tab stop of every page: jumps over the navigation to the page content. */
export const SkipLink = (props: SkipLinkPropsInterface) => {
  const { targetId } = props;

  // Focus the target directly: following the hash would add `#…` to the URL.
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById(targetId)?.focus();
  };

  return (
    <a href={`#${targetId}`} className={styles.link} onClick={handleClick}>
      Skip to main content
    </a>
  );
};
