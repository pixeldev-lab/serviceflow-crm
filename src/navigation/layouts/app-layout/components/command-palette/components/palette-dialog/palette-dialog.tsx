import { SearchOutlined } from '@ant-design/icons';
import { SEARCH_MAX_LENGTH, SEARCH_MIN_LENGTH } from '@shared/constants';
import { Input, Modal } from 'antd';
import {
  type ChangeEvent,
  type KeyboardEvent,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router';

import { useSearchQuery } from '@/api';
import { EmptyState, ErrorState } from '@/components';
import { pluralize } from '@/helpers';
import { useDebouncedValue, useOriginState } from '@/hooks';

import { labelDialogByHeading } from '../../../../helpers';
import {
  PALETTE_HEADING_ID,
  PALETTE_LISTBOX_ID,
  PALETTE_SEARCH_DELAY_MS,
  PALETTE_WIDTH,
} from '../../constants';
import { getOptionElementId } from '../../helpers';
import type { PaletteOptionInterface } from '../../types';
import { PaletteResults } from '../palette-results';
import { SearchOverlay } from './components';
import { buildRecordGroups, getGroupOptions } from './helpers';
import styles from './styles.module.css';
import type { PaletteDialogPropsInterface } from './types';

/**
 * The search palette (a lazy chunk, preloaded when idle), like Spotlight: only the field until the text has
 * results — clients, jobs and invoices from `GET /api/search`. Desktop: a centred dialog that
 * closes with Escape or a click outside. Phones: `SearchOverlay` (a search bar in place of the
 * header with "Cancel"). Combobox pattern: focus stays in the field, arrows move the active
 * option, Enter opens it. Mounted anew for every opening, so it always starts empty.
 */
export const PaletteDialog = (props: PaletteDialogPropsInterface) => {
  const { isOpen, isCompact, headerTop, originLabel, inputRef, onClose, onAfterClose } = props;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const originState = useOriginState(originLabel);
  const [text, setText] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const hasNavigatedRef = useRef(false);
  // Enter pressed while the records for the current text are still loading.
  const isEnterPendingRef = useRef(false);

  const trimmedText = text.trim();
  const searchText = useDebouncedValue(trimmedText, PALETTE_SEARCH_DELAY_MS);
  const isSearching = trimmedText.length >= SEARCH_MIN_LENGTH;
  const searchQuery = useSearchQuery(isSearching ? searchText : '');
  const results = isSearching ? searchQuery.data : undefined;

  const groups = useMemo(
    () => (results ? buildRecordGroups(results, searchText) : []),
    [results, searchText],
  );
  const options = useMemo(() => getGroupOptions(groups), [groups]);
  const activeOption = options.find((option) => option.id === activeId) ?? options[0];

  const isLoading = isSearching && searchQuery.isPending;
  const isError = isSearching && searchQuery.isError && !results;
  const isRefreshing = isSearching && (searchQuery.isPlaceholderData || searchText !== trimmedText);
  const isWaitingForRecords = isLoading || isRefreshing;
  const hasNoRecords = Boolean(results) && groups.length === 0 && !isRefreshing;
  const hasResultsArea = options.length > 0 || isLoading || isError || hasNoRecords;

  // Opened before this chunk was loaded: the opener could not focus the field, so do it here.
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
    // Only on mount: a fresh dialog is mounted for every opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isOpen && activeOption) {
      document
        .getElementById(getOptionElementId(activeOption))
        ?.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, activeOption]);

  const handleSelect = (option: PaletteOptionInterface) => {
    // A record opened from its own page gets no back link to itself.
    const isSamePage = option.path.split('?')[0] === pathname;
    const state = option.hasOrigin && originLabel && !isSamePage ? originState : undefined;

    hasNavigatedRef.current = true;
    navigate(option.path, { state });
    onClose();
  };

  const selectPendingOption = useEffectEvent(() => {
    if (isEnterPendingRef.current && activeOption) {
      isEnterPendingRef.current = false;
      handleSelect(activeOption);
    }
  });

  // Runs the Enter pressed while searching once the records for the typed text have arrived.
  useEffect(() => {
    if (!isWaitingForRecords) {
      selectPendingOption();
    }
  }, [isWaitingForRecords]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setText(event.target.value);
    setActiveId(null);
    isEnterPendingRef.current = false;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) {
      return;
    }

    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && options.length > 0) {
      event.preventDefault();
      const index = activeOption ? options.indexOf(activeOption) : -1;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActiveId(options[(index + step + options.length) % options.length]?.id ?? null);
    }

    if (event.key === 'Enter') {
      event.preventDefault();

      // The listed records may belong to the previous text: open the choice once they match.
      if (isWaitingForRecords) {
        isEnterPendingRef.current = true;
      } else if (activeOption) {
        handleSelect(activeOption);
      }
    }
  };

  // antd moves focus to the dialog box when it opens; give it back to the field.
  const handleOpenChange = (isOpened: boolean) => {
    if (isOpened) {
      inputRef.current?.focus();
    }
  };

  const handleHover = (option: PaletteOptionInterface) => {
    setActiveId(option.id);
  };

  const getStatusText = (): string => {
    if (isLoading) return 'Searching…';
    if (isError) return 'Search failed.';
    if (!trimmedText) return '';
    return pluralize(options.length, 'result');
  };

  // The same field as the lists' search (`SearchInput`): default size, border at rest, theme
  // focus halo, clear button.
  const field = (
    <>
      <Input
        ref={inputRef}
        autoFocus
        allowClear
        prefix={<SearchOutlined aria-hidden="true" />}
        placeholder="Search clients, jobs, invoices…"
        maxLength={SEARCH_MAX_LENGTH}
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-label="Search clients, jobs and invoices"
        aria-autocomplete="list"
        aria-expanded={options.length > 0}
        aria-controls={options.length > 0 ? PALETTE_LISTBOX_ID : undefined}
        aria-activedescendant={activeOption ? getOptionElementId(activeOption) : undefined}
        autoComplete="off"
        spellCheck={false}
      />
      <div role="status" className="visually-hidden">
        {getStatusText()}
      </div>
    </>
  );

  const resultsContent = hasResultsArea ? (
    <>
      {options.length > 0 && (
        <PaletteResults
          groups={groups}
          activeOptionId={activeOption?.id}
          isBusy={isRefreshing}
          isSingleLine={!isCompact}
          onSelect={handleSelect}
          onHover={handleHover}
        />
      )}
      {isLoading && <p className={styles.note}>Searching clients, jobs and invoices…</p>}
      {isError && (
        <ErrorState
          error={searchQuery.error}
          onRetry={() => void searchQuery.refetch()}
          isRetrying={searchQuery.isFetching}
          isCompact
        />
      )}
      {hasNoRecords && (
        <EmptyState
          title={`No matches for “${searchText}”`}
          description="Try a client name, a city, a job number like #1181 or an invoice number."
          illustration="search"
          isCompact
        />
      )}
    </>
  ) : null;

  if (isCompact) {
    return (
      <SearchOverlay
        isOpen={isOpen}
        headerTop={headerTop}
        headingId={PALETTE_HEADING_ID}
        field={field}
        onClose={onClose}
        onClosed={() => onAfterClose(hasNavigatedRef.current)}
      >
        {resultsContent}
      </SearchOverlay>
    );
  }

  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      afterOpenChange={handleOpenChange}
      afterClose={() => onAfterClose(hasNavigatedRef.current)}
      closable={false}
      width={PALETTE_WIDTH}
      className={styles.palette}
      classNames={{ wrapper: styles.wrapper, body: styles.body }}
      focusable={{ focusTriggerAfterClose: false }}
      footer={null}
    >
      <h2 id={PALETTE_HEADING_ID} ref={labelDialogByHeading} className="visually-hidden">
        Search
      </h2>
      <div className={styles.searchBar}>{field}</div>
      {resultsContent && <div className={styles.results}>{resultsContent}</div>}
    </Modal>
  );
};
