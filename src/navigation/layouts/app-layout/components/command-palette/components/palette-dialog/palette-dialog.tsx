import { SearchOutlined } from '@ant-design/icons';
import { SEARCH_MIN_LENGTH } from '@shared/constants';
import { Button, Input, type InputRef, Modal } from 'antd';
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
import { useDebouncedValue, useOriginState, useThemeMode } from '@/hooks';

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
import {
  buildCommandGroups,
  buildRecordGroups,
  filterCommandGroups,
  getGroupOptions,
} from './helpers';
import styles from './styles.module.css';
import type { PaletteDialogPropsInterface } from './types';

/**
 * The palette itself (loaded on first use): actions and pages filtered by the text, plus
 * clients, jobs and invoices from `GET /api/search`. Combobox pattern: focus stays in the
 * input, arrows move the active option, Enter opens it, Escape closes. Mounted anew for every
 * opening, so it always starts empty.
 */
export const PaletteDialog = (props: PaletteDialogPropsInterface) => {
  const { isOpen, isCompact, originLabel, onClose, onAfterClose } = props;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { themeMode, toggleThemeMode } = useThemeMode();
  const originState = useOriginState(originLabel);
  const [text, setText] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const inputRef = useRef<InputRef>(null);
  const hasNavigatedRef = useRef(false);
  // Enter pressed while the records for the current text are still loading.
  const isEnterPendingRef = useRef(false);

  const trimmedText = text.trim();
  const searchText = useDebouncedValue(trimmedText, PALETTE_SEARCH_DELAY_MS);
  const isSearching = trimmedText.length >= SEARCH_MIN_LENGTH;
  const searchQuery = useSearchQuery(isSearching ? searchText : '');
  const results = isSearching ? searchQuery.data : undefined;

  const commandGroups = useMemo(
    () => filterCommandGroups(buildCommandGroups(themeMode === 'dark'), trimmedText),
    [themeMode, trimmedText],
  );
  const recordGroups = useMemo(
    () => (results ? buildRecordGroups(results, searchText) : []),
    [results, searchText],
  );
  const groups = useMemo(() => [...commandGroups, ...recordGroups], [commandGroups, recordGroups]);
  const options = useMemo(() => getGroupOptions(groups), [groups]);
  const activeOption = options.find((option) => option.id === activeId) ?? options[0];

  const isLoading = isSearching && searchQuery.isPending;
  const isError = isSearching && searchQuery.isError && !results;
  const isRefreshing = isSearching && (searchQuery.isPlaceholderData || searchText !== trimmedText);
  const isWaitingForRecords = isLoading || isRefreshing;
  const hasNoRecords = Boolean(results) && recordGroups.length === 0 && !isRefreshing;

  useEffect(() => {
    if (isOpen && activeOption) {
      document
        .getElementById(getOptionElementId(activeOption))
        ?.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, activeOption]);

  const handleSelect = (option: PaletteOptionInterface) => {
    const { action } = option;

    if (action.type === 'toggle-theme') {
      toggleThemeMode();
      onClose();
      return;
    }

    // A record opened from its own page gets no back link to itself.
    const isSamePage = action.path.split('?')[0] === pathname;
    const state = action.hasOrigin && originLabel && !isSamePage ? originState : undefined;

    hasNavigatedRef.current = true;
    navigate(action.path, { state });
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

  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      afterOpenChange={handleOpenChange}
      afterClose={() => onAfterClose(hasNavigatedRef.current)}
      closable={false}
      width={isCompact ? '100%' : PALETTE_WIDTH}
      className={isCompact ? styles.fullScreen : styles.palette}
      classNames={{ container: styles.container, body: styles.body, footer: styles.footer }}
      focusable={{ focusTriggerAfterClose: false }}
      footer={
        isCompact ? null : (
          <div className={styles.hints} aria-hidden="true">
            <span>
              <kbd className={styles.key}>↑</kbd>
              <kbd className={styles.key}>↓</kbd> to move
            </span>
            <span>
              <kbd className={styles.key}>↵</kbd> to open
            </span>
            <span>
              <kbd className={styles.key}>Esc</kbd> to close
            </span>
          </div>
        )
      }
    >
      <h2 id={PALETTE_HEADING_ID} ref={labelDialogByHeading} className="visually-hidden">
        Search and commands
      </h2>
      <div className={styles.searchBar}>
        <Input
          ref={inputRef}
          autoFocus
          variant="borderless"
          size="large"
          prefix={<SearchOutlined aria-hidden="true" />}
          placeholder="Search clients, jobs, invoices or commands…"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-label="Search clients, jobs, invoices or commands"
          aria-autocomplete="list"
          aria-expanded={options.length > 0}
          aria-controls={options.length > 0 ? PALETTE_LISTBOX_ID : undefined}
          aria-activedescendant={activeOption ? getOptionElementId(activeOption) : undefined}
          autoComplete="off"
          spellCheck={false}
          className={styles.input}
        />
        {isCompact && (
          <Button type="text" onClick={onClose}>
            Cancel
          </Button>
        )}
      </div>
      <div className={styles.results}>
        {options.length > 0 && (
          <PaletteResults
            groups={groups}
            activeOptionId={activeOption?.id}
            isBusy={isRefreshing && recordGroups.length > 0}
            onSelect={handleSelect}
            onHover={handleHover}
          />
        )}
        {trimmedText.length === 1 && (
          <p className={styles.note}>
            Type at least 2 characters to search clients, jobs and invoices.
          </p>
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
        {hasNoRecords && options.length > 0 && (
          <p className={styles.note}>No clients, jobs or invoices match “{searchText}”.</p>
        )}
        {hasNoRecords && options.length === 0 && (
          <EmptyState
            title={`No matches for “${searchText}”`}
            description="Try a client name, a city, a job number like #1181 or an invoice number."
            illustration="search"
            isCompact
          />
        )}
      </div>
      <div role="status" className="visually-hidden">
        {getStatusText()}
      </div>
    </Modal>
  );
};
