import type {
  ChampionSummary,
  Event,
  House,
  HousePointsSummary,
  Meet,
  Organisation,
  RecordAlert,
  ResultRecord,
  SchoolRecord,
  ScoringScheme,
  Student,
  User
} from "@sports-centre/domain";

export interface RegistrationRecord {
  id: string;
  meetId: string;
  eventId: string;
  studentId: string;
  source: "student-self" | "teacher-manual" | "admin-import";
  status: "registered" | "withdrawn" | "waitlisted" | "reserve";
  registeredAt: string;
  registeredByUserId?: string;
}

export interface AppStore {
  organisations: Organisation[];
  users: User[];
  houses: House[];
  students: Student[];
  meets: Meet[];
  events: Event[];
  registrations: RegistrationRecord[];
  results: ResultRecord[];
  scoringSchemes: ScoringScheme[];
  schoolRecords: SchoolRecord[];
  recordAlerts: RecordAlert[];
  houseSummaries: Record<string, HousePointsSummary[]>;
  championSummaries: Record<string, ChampionSummary[]>;
  publishedEventIds: Record<string, string[]>;
}

export function createStore(): AppStore {
  return {
    organisations: [],
    users: [],
    houses: [],
    students: [],
    meets: [],
    events: [],
    registrations: [],
    results: [],
    scoringSchemes: [],
    schoolRecords: [],
    recordAlerts: [],
    houseSummaries: {},
    championSummaries: {},
    publishedEventIds: {}
  };
}
