/*
 * The handful of numbers a recipe's clock comes down to, for anything that ships the figures
 * without the schedule they came from.
 *
 * Pulled out of search.json.ts when /export.json needed the same figures. Two endpoints that
 * each worked out `waitMinutes` would be two opinions about one minute, and the export exists
 * so that a program never has to form a third. Nothing here is new arithmetic: it reads
 * buildSchedule() and costOf() and writes down what they said.
 */
import { type Confidence, type Schedule, buildSchedule, handsOnEvidence } from './schedule.ts';
import { costOf, servingsOf } from './scaling.ts';
import type { RawRecipe } from './tree.ts';

export interface TimeSummary {
  /** Elapsed, not the sum: two parallel one-hour waits take one hour. */
  totalMinutes: number;
  /** How much of the work needs you there. */
  handsOnMinutes: number;
  /** The longest stretch of that you cannot sit down in. */
  longestHandsOnMinutes: number;
  /**
   * scaling.md §2's `A`: unattended minutes ON THE CRITICAL PATH, which is not
   * `totalMinutes - handsOnMinutes`. `A + H` is the one-cook clock and sits at or above the
   * timeline the page draws, because the timeline runs some hands-on work on a second pair of
   * hands — gumbo is 102 against 94. 0 for a recipe with no servings line to cost it at.
   */
  waitMinutes: number;
  /** Whether the hands-on figure is the recipe's word, our reading, or nobody's. */
  evidence: Confidence;
  /** Operations the recipe never timed. Every figure above is a floor by exactly this much. */
  untimedCount: number;
}

export function timeSummaryOf(recipe: RawRecipe, schedule: Schedule = buildSchedule(recipe)): TimeSummary {
  /*
   * The recipe costed at its own size. `Growth.written` is the same figure whatever target is
   * asked for, so this one call is where `waitMinutes` comes from. The schedule is handed over
   * rather than rebuilt — costOf() takes one for exactly this reason.
   */
  const servings = servingsOf(recipe);
  const written = servings === null ? null : costOf(recipe, servings, schedule);
  return {
    // Nothing is rounded on the way out — the clock already rounded these, and rounding twice
    // is two opinions about one minute.
    totalMinutes: schedule.totalMinutes,
    handsOnMinutes: schedule.handsOnMinutes,
    longestHandsOnMinutes: schedule.longestHandsOnMinutes,
    // To the two decimals costOf() keeps.
    waitMinutes: written
      ? Math.round((written.elapsed.written - written.standing.written) * 100) / 100
      : 0,
    evidence: handsOnEvidence(schedule),
    untimedCount: schedule.untimedCount,
  };
}
