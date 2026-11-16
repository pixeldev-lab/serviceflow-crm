import { SearchOutlined } from '@ant-design/icons';
import { Input } from 'antd';
import type { ChangeEvent } from 'react';
import { useEffect, useState } from 'react';

import { useDebouncedValue } from '@/hooks';

import type { SearchInputPropsInterface } from './types';

/** Search box that keeps typing local and reports the value after a short pause. */
export const SearchInput = (props: SearchInputPropsInterface) => {
  const { value, onSearch, placeholder = 'Search', className } = props;
  const [draft, setDraft] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);
  const debouncedDraft = useDebouncedValue(draft);

  // The applied value changed outside (back button, "Clear filters"): show it.
  if (value !== syncedValue) {
    setSyncedValue(value);
    setDraft(value);
  }

  useEffect(() => {
    if (debouncedDraft.trim() !== value) {
      onSearch(debouncedDraft.trim());
    }
    // Only react to typing; `value` and `onSearch` changes must not re-trigger a search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedDraft]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDraft(event.target.value);
  };

  return (
    <Input
      className={className}
      value={draft}
      onChange={handleChange}
      placeholder={placeholder}
      prefix={<SearchOutlined aria-hidden="true" />}
      allowClear
      aria-label={placeholder}
    />
  );
};
