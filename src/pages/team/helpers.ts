import type { CrewMemberInterface } from '@shared/types';

import { LEAD_ROLE } from './constants';

/** Members per crew id; the crew lead first, then by name. */
export const groupMembersByCrew = (
  members: CrewMemberInterface[],
): Map<string, CrewMemberInterface[]> => {
  const groups = new Map<string, CrewMemberInterface[]>();

  for (const member of members) {
    groups.set(member.crewId, [...(groups.get(member.crewId) ?? []), member]);
  }

  for (const group of groups.values()) {
    group.sort(
      (a, b) =>
        Number(b.role === LEAD_ROLE) - Number(a.role === LEAD_ROLE) || a.name.localeCompare(b.name),
    );
  }

  return groups;
};
