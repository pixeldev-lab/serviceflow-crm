import { ArrowRightOutlined } from '@ant-design/icons';

import { getOptionElementId } from '../../helpers';
import styles from './styles.module.css';
import type { PaletteOptionPropsInterface } from './types';

/**
 * One row of the palette list; focus stays in the field (`aria-activedescendant`). Screen
 * readers get the title as the name and the description and facts (status, amount) as the
 * description, so the parts are not read as one run-on word.
 */
export const PaletteOption = (props: PaletteOptionPropsInterface) => {
  const { option, isActive, isSingleLine, onSelect, onHover } = props;
  const elementId = getOptionElementId(option);
  const titleId = `${elementId}-title`;
  const descriptionId = `${elementId}-description`;
  const extraId = `${elementId}-extra`;
  const describedBy = [option.description && descriptionId, option.extra && extraId]
    .filter(Boolean)
    .join(' ');
  const className = [
    styles.option,
    isSingleLine && styles.singleLine,
    isActive && styles.active,
    option.isLink && styles.link,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      id={elementId}
      role="option"
      aria-selected={isActive}
      aria-labelledby={titleId}
      aria-describedby={describedBy || undefined}
      className={className}
      // Keeps focus in the field; the click still selects.
      onMouseDown={(event) => event.preventDefault()}
      // Mouse move, not enter: rows scrolling under a still pointer must not steal the selection.
      onMouseMove={() => {
        if (!isActive) {
          onHover(option);
        }
      }}
      onClick={() => onSelect(option)}
    >
      {/* Kept empty for "See all" rows, so their text lines up with the records. */}
      <span className={styles.icon} aria-hidden="true">
        {option.icon}
      </span>
      <span className={styles.text}>
        <span id={titleId} className={styles.title}>
          {option.title}
        </span>
        {option.description && (
          <span id={descriptionId} className={styles.description}>
            {option.description}
          </span>
        )}
      </span>
      {option.extra && (
        <span id={extraId} className={styles.extra}>
          {option.extra}
        </span>
      )}
      {option.isLink && <ArrowRightOutlined className={styles.arrow} aria-hidden="true" />}
    </div>
  );
};
