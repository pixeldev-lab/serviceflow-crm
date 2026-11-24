import { QuestionCircleOutlined } from '@ant-design/icons';
import type { MouseEvent } from 'react';

import { HoverTooltip } from '../../../hover-tooltip';
import styles from './styles.module.css';
import type { SearchHelpPropsInterface } from './types';

/** Question mark inside the search field; the tooltip opens on hover and on keyboard focus. */
export const SearchHelp = (props: SearchHelpPropsInterface) => {
  const { description } = props;

  // A click inside the field focuses its input; here the focus stays on the icon.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
  };

  return (
    <HoverTooltip title={description} trigger={['hover', 'focus']}>
      <button type="button" className={styles.help} aria-label={description} onClick={handleClick}>
        <QuestionCircleOutlined aria-hidden="true" />
      </button>
    </HoverTooltip>
  );
};
