import type { ClientTypeType } from '@shared/types';
import { useState } from 'react';

import type { ActiveFilterChipInterface } from '@/components';
import { CompactFilterBar, FilterChips, FilterField, FilterSheet } from '@/components';
import { CLIENT_TYPE_LABELS } from '@/constants';
import { useFormFactor } from '@/hooks';

import { CLIENT_TYPE_OPTIONS, SEARCH_DESCRIPTION, SORT_OPTIONS } from '../../constants';
import { getSortKey } from './helpers';
import type { ClientsCompactFiltersPropsInterface } from './types';

const SORT_TAG_OPTIONS = SORT_OPTIONS.map((option) => ({
  value: option.key,
  label: option.label,
}));

/** Phones and tablets: every filter is behind the Filters button. */
export const ClientsCompactFilters = (props: ClientsCompactFiltersPropsInterface) => {
  const { params, setParams, tags, resultCount, isCountLoading } = props;
  const { isMobile } = useFormFactor();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const tagOptions = tags.map((tag) => ({ value: tag, label: tag }));

  const handleSearch = (search: string) => {
    setParams({ search }, { replace: true });
  };

  const handleTypeChange = (type: ClientTypeType | null) => {
    setParams({ type: type ?? undefined }, { replace: true });
  };

  const handleTagChange = (tag: string | null) => {
    setParams({ tag: tag ?? undefined }, { replace: true });
  };

  const handleSortChange = (key: string | null) => {
    const option = SORT_OPTIONS.find((candidate) => candidate.key === key) ?? SORT_OPTIONS[0];

    if (option) {
      setParams({ sortBy: option.sortBy, sortOrder: option.sortOrder }, { replace: true });
    }
  };

  const handleReset = () => {
    setParams({ type: undefined, tag: undefined }, { replace: true });
  };

  const handleOpenSheet = () => {
    setIsSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setIsSheetOpen(false);
  };

  const chips: ActiveFilterChipInterface[] = [
    ...(params.type
      ? [
          {
            key: 'type',
            label: CLIENT_TYPE_LABELS[params.type],
            onRemove: () => handleTypeChange(null),
          },
        ]
      : []),
    ...(params.tag
      ? [{ key: 'tag', label: params.tag, onRemove: () => handleTagChange(null) }]
      : []),
  ];

  return (
    <>
      <CompactFilterBar
        search={params.search}
        onSearch={handleSearch}
        searchLabel="Search clients"
        searchDescription={SEARCH_DESCRIPTION}
        chips={chips}
        onOpenFilters={handleOpenSheet}
      />
      <FilterSheet
        open={isSheetOpen}
        onClose={handleCloseSheet}
        onReset={handleReset}
        resultCount={resultCount}
        isCountLoading={isCountLoading}
        hasActiveFilters={chips.length > 0}
      >
        <FilterField label="Type">
          <FilterChips<ClientTypeType>
            options={CLIENT_TYPE_OPTIONS}
            value={params.type ?? null}
            onChange={handleTypeChange}
          />
        </FilterField>
        {tags.length > 0 && (
          <FilterField label="Tag">
            <FilterChips<string>
              options={tagOptions}
              value={params.tag ?? null}
              onChange={handleTagChange}
            />
          </FilterField>
        )}
        {/* The table sorts by its headers. */}
        {isMobile && (
          <FilterField label="Sort by">
            <FilterChips<string>
              options={SORT_TAG_OPTIONS}
              value={getSortKey(params)}
              onChange={handleSortChange}
              isRequired
            />
          </FilterField>
        )}
      </FilterSheet>
    </>
  );
};
