import { QuestionCircleOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';
import type { MouseEvent } from 'react';

import { useCanHover } from '@/hooks';

import styles from './styles.module.css';
import type { HelpTooltipPropsInterface } from './types';

/**
 * Question mark of a field: inside it (`SearchInput`) or next to its label. The tooltip opens on
 * hover and on keyboard focus; on touch screens a tap opens it and a tap anywhere closes it.
 */
export const HelpTooltip = (props: HelpTooltipPropsInterface) => {
  const { text } = props;
  const canHover = useCanHover();

  // A click on a field or its label focuses the input; here the focus stays on the icon.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <Tooltip
      title={text}
      trigger={canHover ? ['hover', 'focus'] : 'click'}
      // A centred tooltip would touch the edge of a phone screen.
      placement={canHover ? 'top' : 'topLeft'}
      arrow={{ pointAtCenter: true }}
    >
      <button type="button" className={styles.help} aria-label={text} onClick={handleClick}>
        <QuestionCircleOutlined aria-hidden="true" />
      </button>
    </Tooltip>
  );
};
