import { ILLUSTRATIONS } from './constants';
import styles from './styles.module.css';
import type { IllustrationPropsInterface } from './types';

/**
 * Decorative line-and-tint illustration. Shapes are painted by `data-paint` roles that
 * map to theme tokens, so the same drawing works in the light and dark theme.
 */
export const Illustration = (props: IllustrationPropsInterface) => {
  const { name, size = 'large' } = props;
  const { Drawing, viewBox } = ILLUSTRATIONS[name];

  return (
    <svg
      className={`${styles.root} ${styles[size]}`}
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
    >
      <Drawing />
    </svg>
  );
};
