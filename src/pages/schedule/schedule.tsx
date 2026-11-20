import { PlusOutlined } from '@ant-design/icons';
import { addDays, getTodayUtc, getWeekDates, getWeekStart } from '@shared/helpers';
import type { JobListItemInterface } from '@shared/types';
import { Button, Card } from 'antd';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import {
  getCachedSchedule,
  isScheduleOverlapError,
  type MoveJobVariablesInterface,
  useMoveJobMutation,
  useScheduleQuery,
} from '@/api';
import { ErrorState, PageHeader } from '@/components';
import { pluralize } from '@/helpers';
import { useConfirmScheduleOverlap, useFormFactor, useOriginState, useToast } from '@/hooks';

import {
  ScheduleAgenda,
  ScheduleAgendaSkeleton,
  ScheduleDayStrip,
  ScheduleGrid,
  ScheduleGridSkeleton,
  ScheduleToolbar,
  MoveJobModal,
} from './components';
import {
  buildNewJobPath,
  countJobsByDate,
  findMoveOverlaps,
  getMoveConfirmation,
  getScheduleJobs,
  getSelectedDate,
  toMoveOverlap,
} from './helpers';
import styles from './styles.module.css';

export const SchedulePage = () => {
  const navigate = useNavigate();
  const originState = useOriginState('Schedule');
  const { isDesktop } = useFormFactor();
  // Below 992 px the week grid cannot show seven readable days, so mobile and tablet get the
  // day strip and the agenda of the selected day; jobs move through the card menu there.
  const isAgenda = !isDesktop;
  const [searchParams, setSearchParams] = useSearchParams();
  const today = getTodayUtc();
  const selectedDate = getSelectedDate(searchParams);
  const weekStart = getWeekStart(selectedDate);
  const weekEnd = addDays(weekStart, 6);
  const dates = getWeekDates(weekStart);
  const scheduleQuery = useScheduleQuery(weekStart);
  const schedule = scheduleQuery.data;
  // While another week loads, the previous one stays on screen (dimmed) until it arrives.
  const isWeekLoading = scheduleQuery.isPlaceholderData;
  const jobs = schedule ? getScheduleJobs(schedule) : [];
  const toast = useToast();
  const queryClient = useQueryClient();
  const confirmOverlap = useConfirmScheduleOverlap();
  const moveMutation = useMoveJobMutation();
  // The job whose "Move to…" dialog is open.
  const [movingJob, setMovingJob] = useState<JobListItemInterface | null>(null);

  /**
   * Drops show the result in place; a move from the dialog may land outside the visible day or
   * week, so it confirms where the job went. `mutateAsync` reports every move, also when several
   * run at once (per-call `mutate` callbacks fire only for the latest one). An overlap the
   * cache did not know (another week, stale data) comes back as 409 after the rollback: the
   * user is asked then, and the move is sent again with `allowOverlap`.
   */
  const moveJob = (variables: MoveJobVariablesInterface, isConfirmed: boolean) => {
    moveMutation.mutateAsync(variables).then(
      () => {
        if (isConfirmed) {
          toast.success(getMoveConfirmation(variables));
        }
      },
      async (error: unknown) => {
        if (!isScheduleOverlapError(error)) {
          toast.error(error);

          return;
        }

        if (await confirmOverlap(toMoveOverlap(variables, error.conflicts))) {
          moveJob({ ...variables, allowOverlap: true }, isConfirmed);
        }
      },
    );
  };

  /** Asks before a move that overlaps other jobs of the crew in the cached week. */
  const requestMove = async (variables: MoveJobVariablesInterface, isConfirmed: boolean) => {
    const conflicts = findMoveOverlaps(
      getCachedSchedule(queryClient, variables.scheduledDate),
      variables,
    );

    if (conflicts.length > 0 && !(await confirmOverlap(toMoveOverlap(variables, conflicts)))) {
      return false;
    }

    moveJob(conflicts.length > 0 ? { ...variables, allowOverlap: true } : variables, isConfirmed);

    return true;
  };

  // Today is the default, so it is kept out of the URL.
  const selectDate = (date: string, isReplace = false) => {
    setSearchParams(date === today ? {} : { date }, { replace: isReplace });
  };

  const content = (() => {
    if (scheduleQuery.isPending) {
      return isAgenda ? <ScheduleAgendaSkeleton /> : <ScheduleGridSkeleton />;
    }

    if (scheduleQuery.isError || !schedule) {
      return (
        <ErrorState
          error={scheduleQuery.error}
          onRetry={() => void scheduleQuery.refetch()}
          isRetrying={scheduleQuery.isFetching}
        />
      );
    }

    if (isAgenda) {
      return isWeekLoading ? (
        <ScheduleAgendaSkeleton />
      ) : (
        <ScheduleAgenda
          date={selectedDate}
          jobs={jobs.filter((job) => job.scheduledDate === selectedDate)}
          onMoveRequest={setMovingJob}
        />
      );
    }

    return (
      <ScheduleGrid
        schedule={schedule}
        today={today}
        isFetching={isWeekLoading}
        onMove={(variables) => void requestMove(variables, false)}
        onMoveRequest={setMovingJob}
      />
    );
  })();

  return (
    <>
      <PageHeader
        title="Schedule"
        description={
          isAgenda
            ? 'Jobs of the day by crew.'
            : 'Jobs of the week by crew. Click an empty slot to plan a job, drag a card to move it.'
        }
        extra={
          // The agenda has its own "Add job" for the selected day.
          isAgenda ? undefined : (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() =>
                void navigate(buildNewJobPath({ date: selectedDate }), { state: originState })
              }
            >
              New job
            </Button>
          )
        }
      />
      <Card className={styles.card}>
        <div className={styles.body}>
          <ScheduleToolbar
            weekStart={weekStart}
            weekEnd={weekEnd}
            // The agenda counts the jobs of its day; the week total is for the grid.
            summary={
              schedule && !isWeekLoading && !isAgenda ? pluralize(jobs.length, 'job') : undefined
            }
            isTodayShown={isAgenda ? selectedDate === today : weekStart === getWeekStart(today)}
            isFetching={scheduleQuery.isFetching && !scheduleQuery.isPending}
            onPrevious={() => selectDate(addDays(selectedDate, -7))}
            onNext={() => selectDate(addDays(selectedDate, 7))}
            onToday={() => selectDate(today)}
          />
          {isAgenda && (
            <ScheduleDayStrip
              dates={dates}
              selectedDate={selectedDate}
              today={today}
              counts={isWeekLoading ? {} : countJobsByDate(jobs)}
              onSelect={(date) => selectDate(date, true)}
            />
          )}
          {content}
        </div>
      </Card>
      {movingJob && schedule && (
        <MoveJobModal
          job={movingJob}
          crews={schedule.crews}
          onMove={(variables) => requestMove(variables, true)}
          onClose={() => setMovingJob(null)}
        />
      )}
    </>
  );
};
