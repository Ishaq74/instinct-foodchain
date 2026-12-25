export interface MatchTimersInput {
  readonly remainingTime: number;
  readonly predatorHunger: number;
  readonly flairSeconds: number;
  readonly deltaSeconds: number;
}

export interface MatchTimersResult {
  readonly remainingTime: number;
  readonly predatorHunger: number;
  readonly flairSeconds: number;
}

/**
 * Advances the match-level timers using the prototype's per-frame rules.
 *
 * Time and hunger are intentionally not capped. Flair alone has a zero floor.
 * Victory evaluation and the commands that activate flair remain separate.
 */
export function advanceMatchTimers(
  input: MatchTimersInput,
): MatchTimersResult {
  const { remainingTime, predatorHunger, flairSeconds, deltaSeconds } = input;

  return {
    remainingTime: remainingTime - deltaSeconds,
    predatorHunger: predatorHunger + deltaSeconds * 0.5,
    flairSeconds: Math.max(0, flairSeconds - deltaSeconds),
  };
}
