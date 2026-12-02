import type { DayCheckIn, Week } from "../data/types";
export const LAP_SCORE_IS_PLACEHOLDER = true;
export type Score = (
  week: Week,
  date: string,
  day: DayCheckIn | undefined,
) => number;
// TODO(Barry): implement per design.md section 7
export const lapScore: Score = () => 0.5;
