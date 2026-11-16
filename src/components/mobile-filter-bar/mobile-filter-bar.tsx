import { FilterOutlined } from '@ant-design/icons';
import { Badge, Button, Tag } from 'antd';

import { SearchInput } from '../search-input';
import styles from './styles.module.css';
import type { MobileFilterBarPropsInterface } from './types';

/** Mobile list toolbar: search, a filters button with a counter and removable filter chips. */
export const MobileFilterBar = (props: MobileFilterBarPropsInterface) => {
  const { search, onSearch, searchPlaceholder, chips, onOpenFilters } = props;
  const filtersLabel = chips.length > 0 ? `Filters (${chips.length} active)` : 'Filters';

  return (
    <div className={styles.root}>
      <div className={styles.row}>
        <SearchInput
          className={styles.search}
          value={search}
          onSearch={onSearch}
          placeholder={searchPlaceholder}
        />
        <Badge count={chips.length} size="small" color="var(--sf-color-primary)">
          <Button icon={<FilterOutlined />} aria-label={filtersLabel} onClick={onOpenFilters} />
        </Badge>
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
