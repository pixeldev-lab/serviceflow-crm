import { PALETTE_LISTBOX_ID } from '../../constants';
import { PaletteOption } from '../palette-option';
import styles from './styles.module.css';
import type { PaletteResultsPropsInterface } from './types';

/** The palette's listbox: labelled groups of options. */
export const PaletteResults = (props: PaletteResultsPropsInterface) => {
  const { groups, activeOptionId, isBusy, isSingleLine, onSelect, onHover } = props;

  return (
    <div
      id={PALETTE_LISTBOX_ID}
      role="listbox"
      aria-label="Results"
      aria-busy={isBusy}
      className={isBusy ? `${styles.listbox} ${styles.busy}` : styles.listbox}
    >
      {groups.map((group) => {
        const labelId = `${PALETTE_LISTBOX_ID}-${group.id}`;

        return (
          <div key={group.id} role="group" aria-labelledby={labelId} className={styles.group}>
            <div id={labelId} role="presentation" className={styles.groupTitle}>
              {group.title}
            </div>
            {group.options.map((option) => (
              <PaletteOption
                key={option.id}
                option={option}
                isActive={option.id === activeOptionId}
                isSingleLine={isSingleLine}
                onSelect={onSelect}
                onHover={onHover}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
};
