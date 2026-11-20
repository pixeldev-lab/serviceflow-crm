import { getOptionElementId } from '../../helpers';
import styles from './styles.module.css';
import type { PaletteOptionPropsInterface } from './types';

/** One row of the palette list; focus stays in the input (`aria-activedescendant`). */
export const PaletteOption = (props: PaletteOptionPropsInterface) => {
  const { option, isActive, onSelect, onHover } = props;
  const className = isActive ? `${styles.option} ${styles.active}` : styles.option;

  return (
    <div
      id={getOptionElementId(option)}
      role="option"
      aria-selected={isActive}
      className={className}
      // Keeps focus in the input; the click still selects.
      onMouseDown={(event) => event.preventDefault()}
      // Mouse move, not enter: rows scrolling under a still pointer must not steal the selection.
      onMouseMove={() => {
        if (!isActive) {
          onHover(option);
        }
      }}
      onClick={() => onSelect(option)}
    >
      <span className={styles.icon} aria-hidden="true">
        {option.icon}
      </span>
      <span className={styles.text}>
        <span className={styles.title}>{option.title}</span>
        {option.description && <span className={styles.description}>{option.description}</span>}
      </span>
      {option.extra && <span className={styles.extra}>{option.extra}</span>}
    </div>
  );
};
