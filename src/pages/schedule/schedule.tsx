import { PlusOutlined } from '@ant-design/icons';
import { addDays, getTodayUtc, getWeekDates, getWeekStart } from '@shared/helpers';
import type { JobListItemInterface } from '@shared/types';
import { Button, Card } from 'antd';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { type MoveJobVariablesInterface, useScheduleQuery } from '@/api';
import { ErrorState, MoveJobModal, PageHeader, ScheduleJobModal } from '@/components';
import { focusElementById, focusElementIfLost, pluralize } from '@/helpers';
import { useFormFactor, useOriginState, useRequestJobMove, useScheduleJob } from '@/hooks';

import {
  ScheduleAgenda,
  ScheduleAgendaSkeleton,
  ScheduleDayStrip,
  ScheduleGrid,
  ScheduleGridSkeleton,
  ScheduleToolbar,
} from './components';
import {
  buildNewJobPath,
  countJobsByDate,
  focusScheduleCard,
  getJobActionsId,
  getScheduleJobs,
  getSelectedDate,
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
  const unassignedJobs = jobs.filter((job) => !job.crewId);
  // Drops show the result in place; a move from the dialog may land outside the visible day or
  // week, so it confirms where the job went.
  const requestMove = useRequestJobMove();
  // The agenda's status menu schedules a new job without a crew.
  const scheduleJob = useScheduleJob();
  // The job whose "Move to…" dialog is open.
  const [movingJob, setMovingJob] = useState<JobListItemInterface | null>(null);

  // Today is the default, so it is kept out of the URL.
  const selectDate = (date: string, isReplace = false) => {
    setSearchParams(date === today ? {} : { date }, { replace: isReplace });
  };

  const handleShowUnassigned = () => {
    const [firstJob] = unassignedJobs;

    if (firstJob) {
      focusScheduleCard(firstJob.id);
    }
  };

  const handleMove = (variables: MoveJobVariablesInterface) =>
    requestMove(variables, true, () =>
      // The card has left its cell with the focus, or the job is not on screen any more.
      focusElementIfLost(getJobActionsId(variables.job.id)),
    );

  const handleMoveClose = () => {
    setMovingJob(null);

    if (movingJob) {
      focusElementById(getJobActionsId(movingJob.id));
    }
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
          onScheduleRequest={scheduleJob.requestSchedule}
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
            : 'Click an empty slot to plan a job, drag a card to move it.'
        }
        isDescriptionInline={!isAgenda}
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
            unassignedCount={unassignedJobs.length}
            isTodayShown={isAgenda ? selectedDate === today : weekStart === getWeekStart(today)}
            isFetching={scheduleQuery.isFetching && !scheduleQuery.isPending}
            onPrevious={() => selectDate(addDays(selectedDate, -7))}
            onNext={() => selectDate(addDays(selectedDate, 7))}
            onToday={() => selectDate(today)}
            onShowUnassigned={handleShowUnassigned}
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
          onMove={handleMove}
          onClose={handleMoveClose}
        />
      )}
      <ScheduleJobModal scheduleJob={scheduleJob} />
    </>
  );
};
