import { DownOutlined, TeamOutlined } from '@ant-design/icons';
import type { JobsBulkInputType } from '@shared/schemas';
import type { MenuProps } from 'antd';
import { App, Button, Dropdown } from 'antd';

import { useBulkJobsMutation } from '@/api';
import { JobStatusOption } from '@/components';
import { pluralize } from '@/helpers';
import { useMenuAutoFocus, useToast } from '@/hooks';

import { STATUS_OPTIONS } from '../../constants';
import { UNASSIGN_KEY } from './constants';
import { getResultMessage, getSkippedDescription } from './helpers';
import styles from './styles.module.css';
import type { JobsBulkActionsPropsInterface } from './types';

export const JobsBulkActions = (props: JobsBulkActionsPropsInterface) => {
  const { jobIds, team, onDone, isCompact = false } = props;
  const { notification } = App.useApp();
  const toast = useToast();
  const { mutate, isPending } = useBulkJobsMutation();
  const crewMenuFocus = useMenuAutoFocus();
  const statusMenuFocus = useMenuAutoFocus();

  const crewItems: MenuProps['items'] = [
    ...(team?.crews ?? []).map((crew) => ({ key: crew.id, label: crew.name })),
    { type: 'divider' },
    { key: UNASSIGN_KEY, label: 'Remove crew' },
  ];
  const statusItems: MenuProps['items'] = STATUS_OPTIONS.map((option) => ({
    key: option.value,
    label: <JobStatusOption status={option.value} />,
  }));

  const run = (input: JobsBulkInputType) => {
    mutate(input, {
      onSuccess: (result) => {
        if (result.updatedCount > 0) {
          toast.success(getResultMessage(result));
        } else {
          toast.info(getResultMessage(result));
        }

        if (result.skipped.length > 0) {
          notification.warning({
            title: `${pluralize(result.skipped.length, 'job')} skipped`,
            description: <span className={styles.skipped}>{getSkippedDescription(result)}</span>,
            placement: 'bottomRight',
          });
        }

        onDone();
      },
      onError: (error) => {
        toast.error(error);
      },
    });
  };

  const handleAssignCrew: MenuProps['onClick'] = ({ key }) => {
    run({ action: 'assign_crew', jobIds, crewId: key === UNASSIGN_KEY ? null : key });
  };

  const handleChangeStatus: MenuProps['onClick'] = ({ key }) => {
    const option = STATUS_OPTIONS.find((candidate) => candidate.value === key);

    if (option) {
      run({ action: 'change_status', jobIds, status: option.value });
    }
  };

  return (
    <div className={styles.actions}>
      <Dropdown
        menu={{ items: crewItems, onClick: handleAssignCrew }}
        trigger={['click']}
        autoFocus={crewMenuFocus.autoFocus}
      >
        <Button
          icon={<TeamOutlined />}
          loading={isPending}
          size={isCompact ? 'middle' : undefined}
          onClickCapture={crewMenuFocus.onTriggerClick}
        >
          Assign crew <DownOutlined className={styles.caret} />
        </Button>
      </Dropdown>
      <Dropdown
        menu={{ items: statusItems, onClick: handleChangeStatus }}
        trigger={['click']}
        autoFocus={statusMenuFocus.autoFocus}
      >
        <Button loading={isPending} onClickCapture={statusMenuFocus.onTriggerClick}>
          Change status <DownOutlined className={styles.caret} />
        </Button>
      </Dropdown>
    </div>
  );
};
