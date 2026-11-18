import styles from './styles.module.css';
import type { FullScreenStatePropsInterface } from './types';

/** Centred full-screen state (loading or error) shown before the app layout can render. */
export const FullScreenState = (props: FullScreenStatePropsInterface) => {
  const { children, isBusy } = props;

  return (
    <div className={styles.screen} aria-busy={isBusy || undefined}>
      {children}
    </div>
  );
};
