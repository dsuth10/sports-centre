export type Gender = "male" | "female" | "other";
export type MeetType = "swimming" | "athletics" | "cross-country" | "generic";
export type EventDiscipline = "track" | "field" | "swim" | "run" | "novelty" | "team";
export type VisibilityMode = "live" | "delayed" | "manual-publish" | "hidden";
export type ResultStatus = "DNS" | "DNF" | "DSQ" | "OK" | "participation-only";
export type ScoringType = "place-based" | "standards-based" | "hybrid";
export type TieHandling = "split-points" | "all-awarded" | "athlete-order";
export type UserRole =
  | "admin"
  | "meet_director"
  | "teacher"
  | "official"
  | "results_tent_admin"
  | "commentator"
  | "student"
  | "viewer"
  | "house_captain"
  | "system_admin";

export interface User {
  id: string;
  organisationId: string;
  email: string;
  name: string;
  role: UserRole;
  status: "active" | "inactive";
}

export interface Organisation {
  id: string;
  name: string;
  timezone: string;
  logoUrl?: string;
}

export interface House {
  id: string;
  organisationId: string;
  name: string;
  colour: string;
  abbreviation: string;
}

export interface Category {
  id: string;
  organisationId: string;
  name: string;
  type: "age" | "grade";
  minAge?: number;
  maxAge?: number;
  minGrade?: number;
  maxGrade?: number;
}

export interface Student {
  id: string;
  organisationId: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  dateOfBirth: string;
  yearLevel: number;
  houseId: string;
}

export interface Meet {
  id: string;
  organisationId: string;
  name: string;
  type: MeetType;
  startDate: string;
  endDate: string;
  venue: string;
  visibilityMode: VisibilityMode;
  status: "planning" | "registration-open" | "live" | "completed";
  scoringSchemeId: string;
  publicResultsCode?: string;
  registrationOpenAt?: string;
  registrationCloseAt?: string;
  maxEventsPerStudent?: number;
  registrationsLocked: boolean;
}

export interface Event {
  id: string;
  meetId: string;
  name: string;
  discipline: EventDiscipline;
  isRelay: boolean;
  isTeamEvent: boolean;
  numAttempts: number;
  attemptAggregation: "best" | "average";
  status: "scheduled" | "in-progress" | "completed";
  eligibleGenders?: Gender[];
}

export interface ResultInput {
  studentId: string;
  rawPerformance?: string;
  performanceValue?: number;
  performanceUnit?: "seconds" | "milliseconds" | "cm" | "m" | "place";
  explicitPlace?: number;
  status: ResultStatus;
}

export interface ResultRecord extends ResultInput {
  id: string;
  meetId: string;
  eventId: string;
  houseId: string;
  place: number;
  pointsAwarded: number;
  isNewRecord: boolean;
  enteredAt: string;
}

export interface SchoolRecord {
  id: string;
  organisationId: string;
  eventId: string;
  categoryId?: string;
  gender?: Gender;
  performanceValue: number;
  performanceUnit: "seconds" | "milliseconds" | "cm" | "m";
  studentName: string;
  achievedAt: string;
}

export interface PlacePointsTable {
  [place: string]: number;
}

export interface PlaceBasedConfig {
  scoreType: "place-based";
  pointsTables: {
    standard: PlacePointsTable;
    relay?: PlacePointsTable;
    novelty?: PlacePointsTable;
  };
  participationPoints: number;
  tieHandling: TieHandling;
  minPlaceForPoints: number;
  maxPlaceForPoints: number;
  noveltyEventsPointsOverride?: Record<string, PlacePointsTable>;
}

export interface ScoringScheme {
  id: string;
  organisationId: string;
  name: string;
  type: ScoringType;
  configurationJson: PlaceBasedConfig | Record<string, unknown>;
}

export interface RecordAlert {
  id: string;
  meetId: string;
  eventId: string;
  studentId: string;
  oldRecordValue: number;
  newRecordValue: number;
  performanceUnit: "seconds" | "milliseconds" | "cm" | "m";
  createdAt: string;
}

export interface HousePointsSummary {
  houseId: string;
  houseName: string;
  totalPoints: number;
  rank: number;
}

export interface ChampionSummary {
  studentId: string;
  studentName: string;
  houseId: string;
  totalPoints: number;
  rank: number;
}

export interface ScoreResult {
  studentId: string;
  place: number;
  eventPoints: number;
  participationPoints: number;
  totalPoints: number;
}
