import { SearchOutlined } from '@ant-design/icons';
import { Button, Tooltip } from 'antd';

import { PALETTE_ARIA_KEYSHORTCUTS } from '../../constants';
import type { SearchTriggerPropsInterface } from './types';

/** Header icon button that opens the command palette; the tooltip names the shortcut. */
export const SearchTrigger = (props: SearchTriggerPropsInterface) => {
  const { shortcutLabel, isOpen, onClick, onPreload, buttonRef } = props;

  return (
    <Tooltip title={`Search (${shortcutLabel})`}>
      <Button
        ref={buttonRef}
        type="text"
        icon={<SearchOutlined />}
        aria-label="Search"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-keyshortcuts={PALETTE_ARIA_KEYSHORTCUTS}
        onClick={onClick}
        onPointerEnter={onPreload}
        onFocus={onPreload}
      />
    </Tooltip>
  );
};
