export interface CrewRowInterface {
  id: string;
  name: string;
  color: string;
}

export interface CrewMemberRowInterface {
  id: string;
  crew_id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  skills: string;
  color: string;
}

export interface CrewWorkloadDayRowInterface {
  crew_id: string;
  scheduled_date: string;
  minutes: number;
  job_count: number;
}

export interface CrewJobCountsRowInterface {
  crew_id: string | null;
  open_count: number;
  completed_count: number;
}
