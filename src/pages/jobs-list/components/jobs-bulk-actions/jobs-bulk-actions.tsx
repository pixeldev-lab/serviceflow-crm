import { DownOutlined, TeamOutlined } from '@ant-design/icons';
import { isEarlyStart, isFinalJobStatus } from '@shared/helpers';
import type { JobsBulkInputType } from '@shared/schemas';
import type { BulkJobsResultInterface } from '@shared/types';
import { useQueryClient } from '@tanstack/react-query';
import type { MenuProps } from 'antd';
import { App, Button, Dropdown } from 'antd';

import { getCachedJobs, isScheduleOverlapError, useBulkJobsMutation } from '@/api';
import { JobStatusOption } from '@/components';
import { focusElementIfLost, pluralize } from '@/helpers';
import {
  useConfirmCompletion,
  useConfirmEarlyStart,
  useConfirmScheduleOverlap,
  useMenuAutoFocus,
  useToast,
} from '@/hooks';

import { STATUS_OPTIONS } from '../../constants';
import { ASSIGN_CREW_ID, CHANGE_STATUS_ID, UNASSIGN_KEY } from './constants';
import { getBulkConflicts, getResultMessage, getSkippedDescription } from './helpers';
import styles from './styles.module.css';
import type { AssignCrewInputType, JobsBulkActionsPropsInterface } from './types';

export const JobsBulkActions = (props: JobsBulkActionsPropsInterface) => {
  const { jobIds, team, onDone, isCompact = false } = props;
  const { notification } = App.useApp();
  const toast = useToast();
  const queryClient = useQueryClient();
  const confirmCompletion = useConfirmCompletion();
  const confirmEarlyStart = useConfirmEarlyStart();
  const confirmOverlap = useConfirmScheduleOverlap();
  const { mutateAsync, isPending } = useBulkJobsMutation();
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

  const showResult = (result: BulkJobsResultInterface) => {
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
  };

  // The page may be left while the dialog is open; per-call `mutate` callbacks would be lost.
  const run = (input: JobsBulkInputType, triggerId: string) => {
    mutateAsync(input)
      .then(showResult, toast.error)
      // The bar leaves with the selection: the focus goes to the page heading.
      .finally(() => focusElementIfLost(triggerId));
  };

  const assignCrew = async (input: AssignCrewInputType) => {
    try {
      showResult(await mutateAsync(input));
    } catch (error) {
      // The server knows every job of the crew; the list may show only some of them.
      if (isScheduleOverlapError(error)) {
        const isConfirmed = await confirmOverlap({
          crewName: team?.crews.find((crew) => crew.id === input.crewId)?.name ?? null,
          bulkConflicts: getBulkConflicts(error),
        });

        if (isConfirmed) {
          await assignCrew({ ...input, allowOverlap: true });

          return;
        }
      } else {
        toast.error(error);
      }
    }

    focusElementIfLost(ASSIGN_CREW_ID);
  };

  const handleAssignCrew: MenuProps['onClick'] = ({ key }) => {
    void assignCrew({
      action: 'assign_crew',
      jobIds,
      crewId: key === UNASSIGN_KEY ? null : key,
    });
  };

  const handleChangeStatus: MenuProps['onClick'] = async ({ key, domEvent }) => {
    const option = STATUS_OPTIONS.find((candidate) => candidate.value === key);

    if (!option) {
      return;
    }

    if (isFinalJobStatus(option.value)) {
      // The same key press would also activate the button the opened dialog focuses.
      domEvent.preventDefault();

      if (!(await confirmCompletion({ jobCount: jobIds.length }))) {
        focusElementIfLost(CHANGE_STATUS_ID);

        return;
      }
    }

    const earlyCount = getCachedJobs(queryClient, jobIds).filter(
      (job) => job.status === 'scheduled' && isEarlyStart(option.value, job.scheduledDate),
    ).length;

    if (earlyCount > 0) {
      domEvent.preventDefault();

      if (!(await confirmEarlyStart({ jobCount: jobIds.length, earlyCount }))) {
        focusElementIfLost(CHANGE_STATUS_ID);

        return;
      }
    }

    run({ action: 'change_status', jobIds, status: option.value }, CHANGE_STATUS_ID);
  };

  return (
    <div className={styles.actions}>
      <Dropdown
        menu={{
          items: crewItems,
          onClick: handleAssignCrew,
          onKeyDown: crewMenuFocus.onMenuKeyDown,
        }}
        trigger={['click']}
        autoFocus={crewMenuFocus.autoFocus}
      >
        <Button
          id={ASSIGN_CREW_ID}
          icon={<TeamOutlined />}
          loading={isPending}
          size={isCompact ? 'middle' : undefined}
          onClickCapture={crewMenuFocus.onTriggerClick}
        >
          Assign crew <DownOutlined className={styles.caret} />
        </Button>
      </Dropdown>
      <Dropdown
        menu={{
          items: statusItems,
          onClick: (info) => void handleChangeStatus(info),
          onKeyDown: statusMenuFocus.onMenuKeyDown,
        }}
        trigger={['click']}
        autoFocus={statusMenuFocus.autoFocus}
      >
        <Button
          id={CHANGE_STATUS_ID}
          loading={isPending}
          onClickCapture={statusMenuFocus.onTriggerClick}
        >
          Change status <DownOutlined className={styles.caret} />
        </Button>
      </Dropdown>
    </div>
  );
};
