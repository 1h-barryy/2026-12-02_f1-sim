export type Mode = "push" | "balanced" | "easy";
export type CarId = "you" | "lastWeek" | "bestWeek" | "average" | "rookie";
export interface DayCheckIn {
  date: string;
  energy: 1 | 2 | 3 | 4 | 5;
  onPlan: "no" | "partly" | "yes";
  rested: boolean;
  note?: string;
}
export interface Week {
  id: string;
  mode: Mode;
  pitDays: string[];
  checkIns: DayCheckIn[];
  carryLine?: string;
  status: "open" | "finished";
}
export interface RaceResult {
  weekId: string;
  lapTimes: number[];
  wearByDay: number[];
  positionsByDay: Record<string, number[]>;
  finalPosition: number;
  outcome: "podium" | "finish" | "dnf";
}
