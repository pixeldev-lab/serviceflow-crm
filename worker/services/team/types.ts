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
