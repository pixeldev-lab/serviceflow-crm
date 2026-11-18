export interface CrewInterface {
  id: string;
  name: string;
  color: string;
}

export interface CrewMemberInterface {
  id: string;
  crewId: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  skills: string[];
  color: string;
}

export interface TeamInterface {
  crews: CrewInterface[];
  members: CrewMemberInterface[];
}

export interface CrewWorkloadDayInterface {
  date: string;
  /** Booked time of the crew's non-cancelled jobs on this day. */
  minutes: number;
  jobCount: number;
  /** Working time of the crew on this day: a full day on weekdays, 0 on weekends. */
  capacityMinutes: number;
}

export interface CrewWorkloadInterface {
  crewId: string;
  /** Monday to Sunday of the current week. */
  days: CrewWorkloadDayInterface[];
  bookedMinutes: number;
  capacityMinutes: number;
  /** New, scheduled and in-progress jobs of the crew on any date. */
  openJobCount: number;
  /** Jobs completed from `completedSince` to `today`. */
  completedJobCount: number;
}

/** Workload of every crew this week plus job counts. */
export interface TeamWorkloadInterface {
  today: string;
  weekStart: string;
  weekEnd: string;
  completedSince: string;
  crews: CrewWorkloadInterface[];
  unassignedOpenJobCount: number;
}
