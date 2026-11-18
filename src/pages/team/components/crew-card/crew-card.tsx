import { CrewTag, EmptyState, SectionCard } from '@/components';

import { CrewMemberItem, CrewWorkload } from './components';
import { getCrewDescription } from './helpers';
import styles from './styles.module.css';
import type { CrewCardPropsInterface } from './types';

/** One crew: this week's workload, job counts and the people in it. */
export const CrewCard = (props: CrewCardPropsInterface) => {
  const { crew, members, workload, today, completedSince } = props;

  return (
    <SectionCard
      id={crew.id}
      title={<CrewTag name={crew.name} color={crew.color} />}
      description={getCrewDescription(members)}
    >
      {workload && (
        <CrewWorkload workload={workload} today={today} completedSince={completedSince} />
      )}
      <div className={styles.members}>
        <h3 className={styles.membersTitle}>Members</h3>
        {members.length > 0 ? (
          <ul className={styles.memberList}>
            {members.map((member) => (
              <CrewMemberItem key={member.id} member={member} />
            ))}
          </ul>
        ) : (
          <EmptyState illustration="team" title="No members yet" isCompact />
        )}
      </div>
    </SectionCard>
  );
};
