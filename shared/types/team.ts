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
