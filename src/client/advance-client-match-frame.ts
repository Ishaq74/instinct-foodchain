import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import type { AdvanceMatchFrameResult } from "@/core/game/advance-match-frame";
import { advanceMatchFixedSteps } from "@/application/advance-match-fixed-steps";
import {
  advanceFixedStepClock,
  type FixedStepClockResult,
} from "@/application/fixed-step-clock";
import type { MatchInputSnapshot } from "@/application/match-input";
import type {
  FinishedApplicationState,
  MenuApplicationState,
  PausedApplicationState,
  PlayingApplicationState,
} from "@/application/match-lifecycle";

export type ClientApplicationState<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
> =
  | MenuApplicationState
  | PlayingApplicationState<TPlayer, TAi>
  | PausedApplicationState<TPlayer, TAi>
  | FinishedApplicationState<TPlayer, TAi>;

export interface AdvanceClientMatchFrameInput<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
> {
  readonly state: ClientApplicationState<TPlayer, TAi>;
  /** Fractional fixed-step remainder retained between rendered frames. */
  readonly accumulatorSeconds: number;
  /** Wall-clock time since the previous rendered frame. */
  readonly elapsedSeconds: number;
  readonly snapshot: MatchInputSnapshot;
  readonly random: () => number;
}

export interface AdvanceClientMatchFrameResult<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
> {
  readonly state: ClientApplicationState<TPlayer, TAi>;
  readonly accumulatorSeconds: number;
  readonly clock: FixedStepClockResult | null;
  readonly executedSteps: number;
  readonly oneShotConsumed: boolean;
  readonly frames: readonly AdvanceMatchFrameResult<TPlayer, TAi>[];
}

/**
 * Bridges one rendered Client frame to the fixed-step Application simulation.
 *
 * Only the playing phase consumes elapsed time. Paused, finished and menu
 * states leave the simulation remainder untouched and execute no Core ticks.
 * The caller remains responsible for buffering one-shot physical inputs until
 * oneShotConsumed is true, rendering the returned state, and resetting its
 * wall-clock reference after pause or document visibility changes.
 */
export function advanceClientMatchFrame<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
>(
  input: AdvanceClientMatchFrameInput<TPlayer, TAi>,
): AdvanceClientMatchFrameResult<TPlayer, TAi> {
  const { state, accumulatorSeconds, elapsedSeconds, snapshot, random } = input;

  if (state.status !== "playing") {
    return {
      state,
      accumulatorSeconds,
      clock: null,
      executedSteps: 0,
      oneShotConsumed: false,
      frames: [],
    };
  }

  const clock = advanceFixedStepClock({
    accumulatorSeconds,
    elapsedSeconds,
  });
  const advanced = advanceMatchFixedSteps({
    state: state.match,
    snapshot,
    steps: clock.steps,
    random,
  });

  if (advanced.executedSteps === 0) {
    return {
      state,
      accumulatorSeconds: clock.accumulatorSeconds,
      clock,
      executedSteps: 0,
      oneShotConsumed: false,
      frames: [],
    };
  }

  const victory = advanced.state.victory;
  const nextState: PlayingApplicationState<TPlayer, TAi> | FinishedApplicationState<TPlayer, TAi> =
    victory === null
      ? { status: "playing", match: advanced.state }
      : {
          status: "finished",
          match: { ...advanced.state, victory },
        };

  return {
    state: nextState,
    accumulatorSeconds: clock.accumulatorSeconds,
    clock,
    executedSteps: advanced.executedSteps,
    oneShotConsumed: advanced.oneShotConsumed,
    frames: advanced.frames,
  };
}
