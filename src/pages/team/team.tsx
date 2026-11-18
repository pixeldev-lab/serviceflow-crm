import { Button } from 'antd';
import { useNavigate } from 'react-router';

import { useTeamQuery, useTeamWorkloadQuery } from '@/api';
import { EmptyState, ErrorState, PageHeader } from '@/components';
import { ROUTE_PATHS } from '@/navigation/route-paths';

import { CrewCard, TeamSkeleton, UnassignedJobsNotice } from './components';
import { groupMembersByCrew } from './helpers';
import styles from './styles.module.css';

export const TeamPage = () => {
  const navigate = useNavigate();
  const teamQuery = useTeamQuery();
  const workloadQuery = useTeamWorkloadQuery();

  const handleRetry = () => {
    if (teamQuery.isError) {
      void teamQuery.refetch();
    }

    if (workloadQuery.isError) {
      void workloadQuery.refetch();
    }
  };

  const handleOpenSchedule = () => {
    void navigate(ROUTE_PATHS.schedule);
  };

  const renderContent = () => {
    if (teamQuery.isPending || workloadQuery.isPending) {
      return <TeamSkeleton />;
    }

    if (teamQuery.isError || workloadQuery.isError) {
      return (
        <ErrorState
          error={teamQuery.error ?? workloadQuery.error}
          onRetry={handleRetry}
          isRetrying={teamQuery.isRefetching || workloadQuery.isRefetching}
        />
      );
    }

    const team = teamQuery.data;
    const workload = workloadQuery.data;

    if (team.crews.length === 0) {
      return (
        <EmptyState
          illustration="team"
          title="No crews yet"
          description="Crews and their members appear here once they are set up."
        />
      );
    }

    const membersByCrew = groupMembersByCrew(team.members);

    return (
      <div className={styles.content}>
        {workload.unassignedOpenJobCount > 0 && (
          <UnassignedJobsNotice count={workload.unassignedOpenJobCount} />
        )}
        <div className={styles.grid}>
          {team.crews.map((crew) => (
            <CrewCard
              key={crew.id}
              crew={crew}
              members={membersByCrew.get(crew.id) ?? []}
              workload={workload.crews.find((item) => item.crewId === crew.id)}
              today={workload.today}
              completedSince={workload.completedSince}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Team"
        description="Crews, members and this week's workload."
        extra={<Button onClick={handleOpenSchedule}>Open schedule</Button>}
      />
      {renderContent()}
    </>
  );
};
