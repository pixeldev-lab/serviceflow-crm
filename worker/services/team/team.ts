import type { TeamInterface } from '@shared/types';

import { parseJsonArray } from '../../helpers';
import type { CrewMemberRowInterface, CrewRowInterface } from './types';

export const getTeam = async (db: D1Database, workspaceId: string): Promise<TeamInterface> => {
  const [crewsResult, membersResult] = await db.batch<unknown>([
    db
      .prepare('SELECT id, name, color FROM crews WHERE workspace_id = ?1 ORDER BY name')
      .bind(workspaceId),
    db
      .prepare(
        `SELECT id, crew_id, name, role, email, phone, skills, color FROM crew_members
         WHERE workspace_id = ?1 ORDER BY name`,
      )
      .bind(workspaceId),
  ]);

  return {
    crews: (crewsResult?.results ?? []) as CrewRowInterface[],
    members: ((membersResult?.results ?? []) as CrewMemberRowInterface[]).map((row) => ({
      id: row.id,
      crewId: row.crew_id,
      name: row.name,
      role: row.role,
      email: row.email,
      phone: row.phone,
      skills: parseJsonArray<string>(row.skills),
      color: row.color,
    })),
  };
};
