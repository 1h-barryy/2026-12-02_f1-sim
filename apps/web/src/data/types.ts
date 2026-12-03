export type Mode = "push" | "balanced" | "easy";
export type CarId = "you" | "lastWeek" | "bestWeek" | "average" | "rookie";
export const sectorIds = ["morning", "afternoon", "evening"] as const;
export type SectorId = (typeof sectorIds)[number];
export const feels = ["great", "good", "okay", "drained"] as const;
export type Feel = (typeof feels)[number];
export interface FocusItem {
  id: string;
  text: string;
  colorSlot: 0 | 1 | 2;
}
export type SectorEntry = { focusId?: string } & (
  { isBreak: true; feel?: Feel } | { isBreak: false; feel: Feel }
);
export interface DayCheckIn {
  date: string;
  sectors: Partial<Record<SectorId, SectorEntry>>;
  note?: string;
}
export interface Week {
  id: string;
  mode: Mode;
  focus: FocusItem[];
  pitSectors: { date: string; sector: SectorId }[];
  checkIns: DayCheckIn[];
  carryLine?: string;
  status: "open" | "finished";
}
export interface RaceResult {
  weekId: string;
  sectorScores: number[][];
  lapTimes: number[];
  wearByDay: number[];
  positionsByDay: Record<string, number[]>;
  finalPosition: number;
  outcome: "podium" | "finish" | "dnf";
}
