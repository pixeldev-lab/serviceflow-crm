import { lazy, Suspense, useEffect, useEffectEvent, useRef, useState } from 'react';

import { focusPageHeading } from '@/helpers';

import { SearchTrigger } from './components';
import { PALETTE_DIALOG_LOADER } from './constants';
import { getPageLabel, getShortcutLabel, isPaletteShortcut } from './helpers';
import type { CommandPalettePropsInterface } from './types';

// The dialog (search, results, tags, empty and error states) stays out of the app shell.
const PaletteDialog = lazy(() =>
  PALETTE_DIALOG_LOADER().then((module) => ({ default: module.PaletteDialog })),
);

const preloadDialog = () => {
  void PALETTE_DIALOG_LOADER();
};

/**
 * Global search and commands: the header trigger and Ctrl/⌘ K open the palette dialog, which
 * loads on first use (or when the trigger is hovered or focused). Focus returns to where it was
 * after Escape; after a navigation the new page heading has it.
 */
export const CommandPalette = (props: CommandPalettePropsInterface) => {
  const { isCompact } = props;
  const [isOpen, setIsOpen] = useState(false);
  // Every opening mounts a fresh dialog (empty text, first option active).
  const [openCount, setOpenCount] = useState(0);
  const [originLabel, setOriginLabel] = useState('');
  const [shortcutLabel] = useState(getShortcutLabel);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const openPalette = () => {
    const { activeElement } = document;
    // Opened by the shortcut with nothing focused: focus goes back to the search button.
    restoreFocusRef.current =
      activeElement instanceof HTMLElement && activeElement !== document.body
        ? activeElement
        : null;
    setOriginLabel(getPageLabel(document.title));
    setOpenCount((count) => count + 1);
    setIsOpen(true);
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
      {openCount > 0 && (
        <Suspense fallback={null}>
          <PaletteDialog
            key={openCount}
            isOpen={isOpen}
            isCompact={isCompact}
            originLabel={originLabel}
            onClose={closePalette}
            onAfterClose={handleAfterClose}
          />
        </Suspense>
      )}
    </>
  );
};
