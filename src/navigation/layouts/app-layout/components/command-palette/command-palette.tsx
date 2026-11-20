import type { InputRef } from 'antd';
import { lazy, Suspense, useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { focusPageHeading, runWhenIdle } from '@/helpers';

import { SearchTrigger } from './components';
import { PALETTE_DIALOG_LOADER, PALETTE_PRELOAD_TIMEOUT_MS } from './constants';
import { getPageLabel, getShortcutLabel, isPaletteShortcut } from './helpers';
import type { CommandPalettePropsInterface } from './types';

// The dialog (search, results, tags, empty and error states) stays out of the app shell.
const PaletteDialog = lazy(() =>
  PALETTE_DIALOG_LOADER().then((module) => ({ default: module.PaletteDialog })),
);

/**
 * Global search: the header icon and Ctrl/⌘ K open the search dialog. Its chunk is fetched
 * when the browser is idle (or on hover / focus of the icon) and then kept mounted, so opening
 * renders it synchronously and focuses the field inside the same tap — iOS shows the keyboard
 * only then. Focus returns to where it was after closing; after a navigation the new page
 * heading has it.
 */
export const CommandPalette = (props: CommandPalettePropsInterface) => {
  const { isCompact } = props;
  const [isOpen, setIsOpen] = useState(false);
  const [isDialogLoaded, setIsDialogLoaded] = useState(false);
  // Every opening mounts a fresh dialog (empty text, first option active).
  const [openCount, setOpenCount] = useState(0);
  const [originLabel, setOriginLabel] = useState('');
  const [headerTop, setHeaderTop] = useState(0);
  const [shortcutLabel] = useState(getShortcutLabel);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<InputRef>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const preloadDialog = useCallback(() => {
    PALETTE_DIALOG_LOADER().then(
      () => setIsDialogLoaded(true),
      // Retried when the palette is opened (React.lazy loads it again).
      () => undefined,
    );
  }, []);

  useEffect(() => runWhenIdle(preloadDialog, PALETTE_PRELOAD_TIMEOUT_MS), [preloadDialog]);

  const openPalette = () => {
    const { activeElement } = document;
    // Opened by the shortcut with nothing focused: focus goes back to the search button.
    restoreFocusRef.current =
      activeElement instanceof HTMLElement && activeElement !== document.body
        ? activeElement
        : null;

    // Phones: the search bar takes the header's place, wherever scrolling has left it.
    const header = triggerRef.current?.closest('header');

    flushSync(() => {
      setHeaderTop(header ? Math.max(0, header.getBoundingClientRect().top) : 0);
      setOriginLabel(getPageLabel(document.title));
      setOpenCount((count) => count + 1);
      setIsOpen(true);
    });
    // Not loaded yet: the dialog focuses the field itself once it mounts.
    inputRef.current?.focus();
  };

  const closePalette = () => {
    setIsOpen(false);
  };

  const handleShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (!isPaletteShortcut(event)) {
      return;
    }

    event.preventDefault();

    if (isOpen) {
      closePalette();
    } else {
      openPalette();
    }
  });

  useEffect(() => {
    window.addEventListener('keydown', handleShortcut);

    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const handleAfterClose = (hasNavigated: boolean) => {
    const isFocusLost = !document.activeElement || document.activeElement === document.body;

    if (hasNavigated) {
      // A new page focuses its heading; the same page (or a slow one) does not.
      if (isFocusLost) {
        focusPageHeading();
      }
      return;
    }

    const target = restoreFocusRef.current?.isConnected
      ? restoreFocusRef.current
      : triggerRef.current;
    target?.focus();
  };

  return (
    <>
      <SearchTrigger
        shortcutLabel={shortcutLabel}
        isOpen={isOpen}
        onClick={openPalette}
        onPreload={preloadDialog}
        buttonRef={triggerRef}
      />
      {(isDialogLoaded || openCount > 0) && (
        <Suspense fallback={null}>
          <PaletteDialog
            key={openCount}
            isOpen={isOpen}
            isCompact={isCompact}
            headerTop={headerTop}
            originLabel={originLabel}
            inputRef={inputRef}
            onClose={closePalette}
            onAfterClose={handleAfterClose}
          />
        </Suspense>
      )}
    </>
  );
};
