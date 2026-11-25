import { Tag } from 'antd';

import { useFormFactor } from '@/hooks';

import { FiltersButton } from '../filters-button';
import { SearchInput } from '../search-input';
import styles from './styles.module.css';
import type { CompactFilterBarPropsInterface } from './types';

/** List toolbar of phones and tablets: search, a filters button with a counter and removable chips. */
export const CompactFilterBar = (props: CompactFilterBarPropsInterface) => {
  const { search, onSearch, searchLabel, searchDescription, chips, onOpenFilters } = props;
  const { isMobile } = useFormFactor();

  return (
    <div className={styles.root}>
      <div className={styles.row}>
        <SearchInput
          className={styles.search}
          value={search}
          onSearch={onSearch}
          label={searchLabel}
          description={isMobile ? undefined : searchDescription}
        />
        <FiltersButton isIconOnly={isMobile} count={chips.length} onClick={onOpenFilters} />
      </div>
      {chips.length > 0 && (
        <div className={styles.chips}>
          {chips.map((chip) => (
            <Tag
              key={chip.key}
              className={styles.chip}
              closable
              onClose={chip.onRemove}
              closeIcon={<span aria-label={`Remove filter ${chip.label}`}>×</span>}
            >
              {chip.label}
            </Tag>
          ))}
        </div>
      )}
    </div>
  );
};
