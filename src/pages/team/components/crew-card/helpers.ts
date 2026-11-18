import type { CrewMemberInterface } from '@shared/types';

import { pluralize } from '@/helpers';

import { LEAD_ROLE } from '../../constants';

/** "3 members · Lead: Diego Ramirez". */
export const getCrewDescription = (members: CrewMemberInterface[]): string => {
  const lead = members.find((member) => member.role === LEAD_ROLE);
  const count = pluralize(members.length, 'member');

  return lead ? `${count} · Lead: ${lead.name}` : count;
};
