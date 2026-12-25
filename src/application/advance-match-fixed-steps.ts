import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import type { AdvanceMatchFrameResult } from "@/core/game/advance-match-frame";
import { advanceMatchState } from "@/core/game/advance-match-state";
import type { MatchState } from "@/core/game/create-match-state";
import { FIXED_STEP_SECONDS } from "@/application/fixed-step-clock";
import { createMatchTickInput } from "@/application/match-input";
import type { MatchInputSnapshot } from "@/application/match-input";

export interface AdvanceMatchFixedStepsInput<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
> {
  readonly state: MatchState<TPlayer, TAi>;
  readonly snapshot: MatchInputSnapshot;
  /** Number of fixed ticks made available by the application clock. */
  readonly steps: number;
  readonly random: () => number;
}

export interface AdvanceMatchFixedStepsResult<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
> {
  readonly state: MatchState<TPlayer, TAi>;
  /** Number of ticks actually executed; may be lower than requested after victory. */
  readonly executedSteps: number;
  /** True only when a tick actually received the pending one-shot commands. */
  readonly oneShotConsumed: boolean;
  /** Events from each executed tick, in simulation order. */
  readonly frames: readonly AdvanceMatchFrameResult<TPlayer, TAi>[];
}

/**
 * Runs a match for the requested number of fixed simulation ticks.
 *
 * Held input is repeated on every tick. Pending one-shot commands are passed
 * only to the first executed tick. With zero steps, or an already finished
 * match, no command is consumed. The caller retains the snapshot until
 * oneShotConsumed is true. Every frame result is returned so presentation
 * events from early ticks are not lost when more ticks run in one render.
 */
export function advanceMatchFixedSteps<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
>(
  input: AdvanceMatchFixedStepsInput<TPlayer, TAi>,
): AdvanceMatchFixedStepsResult<TPlayer, TAi> {
  const { state: initialState, snapshot, steps, random } = input;

  if (!Number.isInteger(steps) || steps < 0) {
    throw new RangeError("The number of fixed steps must be a non-negative integer.");
  }

  let state = initialState;
  let executedSteps = 0;
  const frames: AdvanceMatchFrameResult<TPlayer, TAi>[] = [];

  while (executedSteps < steps && state.victory === null) {
    const tickInput = createMatchTickInput(snapshot, executedSteps === 0);
    const advanced = advanceMatchState({
      state,
      ...tickInput,
      deltaSeconds: FIXED_STEP_SECONDS,
      random,
    });

    state = advanced.state;
    if (advanced.frame !== null) {
      frames.push(advanced.frame);
    }
    executedSteps += 1;
  }

  return {
    state,
    executedSteps,
    oneShotConsumed: executedSteps > 0,
    frames,
  };
}
