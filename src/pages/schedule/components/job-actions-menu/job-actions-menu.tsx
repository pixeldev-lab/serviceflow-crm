import { MoreOutlined } from '@ant-design/icons';
import { JOB_LOCKED_STATUSES } from '@shared/constants';
import type { MenuProps } from 'antd';
import { Button, Dropdown } from 'antd';
import { useNavigate } from 'react-router';

import { useMenuAutoFocus, useOriginState } from '@/hooks';
import { buildPath } from '@/navigation/route-paths';

import { getJobActionsId } from '../../helpers';
import { JOB_ACTION_ITEMS } from './constants';
import styles from './styles.module.css';
import type { JobActionKeyType, JobActionsMenuPropsInterface } from './types';

/** "⋯" on a schedule card: move the job (the keyboard and touch alternative to dragging) or edit it. */
export const JobActionsMenu = (props: JobActionsMenuPropsInterface) => {
  const { job, onMoveRequest, isCompact = false, className } = props;
  const navigate = useNavigate();
  const originState = useOriginState('Schedule');
  const { autoFocus, onTriggerClick, onMenuKeyDown } = useMenuAutoFocus();

  // Finished jobs cannot be moved or edited, so they have no actions.
  if (JOB_LOCKED_STATUSES.includes(job.status)) {
    return null;
  }

  const handleMenuClick: MenuProps['onClick'] = ({ key, domEvent }) => {
    // The menu is portalled, but React still bubbles its clicks to the cell (which adds a job).
    domEvent.stopPropagation();
    // Enter opens the dialog on keydown; without this its keypress would then activate the
    // dialog's focused Close button and shut it at once.
    domEvent.preventDefault();

    if ((key as JobActionKeyType) === 'move') {
      onMoveRequest(job);
    } else {
      void navigate(buildPath.jobEdit(job.id), { state: originState });
    }
  };

  return (
    <Dropdown
      menu={{ items: JOB_ACTION_ITEMS, onClick: handleMenuClick, onKeyDown: onMenuKeyDown }}
      trigger={['click']}
      placement="bottomRight"
      // Opened from the keyboard, focus moves into the menu, so arrow keys and Enter work.
      autoFocus={autoFocus}
    >
      <Button
        id={getJobActionsId(job.id)}
        type="text"
        size={isCompact ? 'small' : 'middle'}
        icon={<MoreOutlined />}
        className={`${styles.trigger} ${className ?? ''}`}
        aria-label={`Actions for job #${job.number}`}
        onClickCapture={onTriggerClick}
      />
    </Dropdown>
  );
};
