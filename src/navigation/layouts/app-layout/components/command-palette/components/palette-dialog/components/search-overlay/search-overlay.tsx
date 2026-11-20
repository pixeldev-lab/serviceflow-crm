import { Button } from 'antd';
import { type KeyboardEvent, useEffect, useEffectEvent, useRef } from 'react';
import { createPortal } from 'react-dom';

import { THEME_CSS_VAR_KEY } from '@/theme';

import { APP_ROOT_ID } from './constants';
import styles from './styles.module.css';
import type { SearchOverlayPropsInterface } from './types';

/**
 * Phone search, like search in iOS Mail: a search bar in place of the header with "Cancel",
 * the page dimmed below it (a tap there closes) and the results in a panel under the bar.
 * No dialog box and no open animation, so the field can take focus inside the tap that opened
 * it, which iOS needs to show the keyboard.
 */
export const SearchOverlay = (props: SearchOverlayPropsInterface) => {
  const { isOpen, headerTop, headingId, field, children, onClose, onClosed } = props;

  const wasOpenRef = useRef(false);
  const reportClosed = useEffectEvent(onClosed);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const appRoot = document.getElementById(APP_ROOT_ID);
    const previousOverflow = document.body.style.overflow;

    // The page under the overlay is out of reach for Tab, screen readers and scrolling.
    appRoot?.setAttribute('inert', '');
    document.body.style.overflow = 'hidden';

    return () => {
      appRoot?.removeAttribute('inert');
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Runs after the cleanup above, so focus can return to the page (no longer inert).
  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      reportClosed();
    }

    wasOpenRef.current = isOpen;
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
    }
  };

  // Scrolling the results (not a tap on a row) hides the keyboard, as in iOS, so the rows
  // behind it can be reached.
  const handlePanelTouchMove = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  return createPortal(
    <div
      // The portal is outside every antd element: the theme class brings the `--sf-*` variables.
      className={`${THEME_CSS_VAR_KEY} ${styles.overlay}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.mask} aria-hidden="true" onClick={onClose} />
      <h2 id={headingId} className="visually-hidden">
        Search
      </h2>
      {/* The header's position is measured at opening (the banner above it may be scrolled away). */}
      <div className={styles.bar} style={{ marginTop: headerTop }}>
        <div className={styles.field}>{field}</div>
        <Button type="link" className={styles.cancel} onClick={onClose}>
          Cancel
        </Button>
      </div>
      {children && (
        <div className={styles.panel} onTouchMove={handlePanelTouchMove}>
          {children}
        </div>
      )}
    </div>,
    document.body,
  );
};
