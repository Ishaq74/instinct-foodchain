import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import { advanceMatchState } from "@/core/game/advance-match-state";
import type {
  AdvanceMatchStateInput,
  AdvanceMatchStateResult,
} from "@/core/game/advance-match-state";
import type { MatchState } from "@/core/game/create-match-state";
import type { VictoryResult } from "@/core/game/evaluate-victory";

export interface MenuApplicationState {
  readonly status: "menu";
}

export interface PlayingApplicationState<TPlayer extends AiControlledAnimal, TAi extends AiControlledAnimal> {
  readonly status: "playing";
  readonly match: MatchState<TPlayer, TAi>;
}

export interface PausedApplicationState<TPlayer extends AiControlledAnimal, TAi extends AiControlledAnimal> {
  readonly status: "paused";
  readonly match: MatchState<TPlayer, TAi>;
}

export interface FinishedApplicationState<TPlayer extends AiControlledAnimal, TAi extends AiControlledAnimal> {
  readonly status: "finished";
  readonly match: MatchState<TPlayer, TAi> & { readonly victory: VictoryResult };
}

export function startMatch<TPlayer extends AiControlledAnimal, TAi extends AiControlledAnimal>(
  _menu: MenuApplicationState,
  match: MatchState<TPlayer, TAi>,
): PlayingApplicationState<TPlayer, TAi> {
  if (match.victory !== null) {
    throw new Error("A match with an existing victory cannot be started.");
  }
  return { status: "playing", match };
}

export function pauseMatch<TPlayer extends AiControlledAnimal, TAi extends AiControlledAnimal>(
  state: PlayingApplicationState<TPlayer, TAi>,
): PausedApplicationState<TPlayer, TAi> {
  return { status: "paused", match: state.match };
}

export function resumeMatch<TPlayer extends AiControlledAnimal, TAi extends AiControlledAnimal>(
  state: PausedApplicationState<TPlayer, TAi>,
): PlayingApplicationState<TPlayer, TAi> {
  return { status: "playing", match: state.match };
}

export interface AdvanceApplicationMatchResult<TPlayer extends AiControlledAnimal, TAi extends AiControlledAnimal> {
  readonly state:
    | PlayingApplicationState<TPlayer, TAi>
    | FinishedApplicationState<TPlayer, TAi>;
  readonly frame: AdvanceMatchStateResult<TPlayer, TAi>["frame"];
}

/** Advances one active frame and promotes a Core victory to the finished phase. */
export function advancePlayingMatch<TPlayer extends AiControlledAnimal, TAi extends AiControlledAnimal>(
  state: PlayingApplicationState<TPlayer, TAi>,
  input: Omit<AdvanceMatchStateInput<TPlayer, TAi>, "state">,
): AdvanceApplicationMatchResult<TPlayer, TAi> {
  const advanced = advanceMatchState({ ...input, state: state.match });
  const victory = advanced.state.victory;

  if (victory !== null) {
    const finishedMatch = { ...advanced.state, victory };
    return {
      state: { status: "finished", match: finishedMatch },
      frame: advanced.frame,
    };
  }

  return {
    state: { status: "playing", match: advanced.state },
    frame: advanced.frame,
  };
}

/** The Client calls this when the result presentation delay has elapsed. */
export function returnToMenu<TPlayer extends AiControlledAnimal, TAi extends AiControlledAnimal>(
  state: FinishedApplicationState<TPlayer, TAi>,
): MenuApplicationState {
  void state;
  return { status: "menu" };
}
