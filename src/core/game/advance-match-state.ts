import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import { advanceMatchFrame } from "@/core/game/advance-match-frame";
import type {
  AdvanceMatchFrameResult,
  MatchAnimalFrameResult,
} from "@/core/game/advance-match-frame";
import type { MatchState } from "@/core/game/create-match-state";
import type { AnimalActionRequest } from "@/core/movement/advance-animal-frame";
import type { AnimalMovementCommand } from "@/core/movement/advance-animal-movement";

export interface AdvanceMatchStateInput<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
> {
  readonly state: MatchState<TPlayer, TAi>;
  readonly playerMovement: AnimalMovementCommand;
  readonly playerAction?: AnimalActionRequest;
  readonly cryRequested: boolean;
  readonly manualFlairRequested: boolean;
  readonly deltaSeconds: number;
  readonly random: () => number;
}

export interface AdvanceMatchStateResult<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
> {
  readonly state: Omit<MatchState<TPlayer, TAi>, "player" | "ai"> & {
    readonly player: MatchAnimalFrameResult<TPlayer>;
    readonly ai: MatchAnimalFrameResult<TAi>;
  };
  /** Null when the match was already finished and no frame was advanced. */
  readonly frame: AdvanceMatchFrameResult<TPlayer, TAi> | null;
}

/**
 * Advances a live match by one simulation frame.
 *
 * A finished match is terminal: the exact same state is returned and no
 * commands, random values, timers or animal updates are processed.
 */
export function advanceMatchState<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
>(
  input: AdvanceMatchStateInput<TPlayer, TAi>,
): AdvanceMatchStateResult<TPlayer, TAi> {
  const { state } = input;

  if (state.victory !== null) {
    return { state, frame: null };
  }

  const frame = advanceMatchFrame({
    player: state.player,
    ai: state.ai,
    playerDefinition: state.playerDefinition,
    aiDefinition: state.aiDefinition,
    playerMovement: input.playerMovement,
    playerAction: input.playerAction,
    cryRequested: input.cryRequested,
    manualFlairRequested: input.manualFlairRequested,
    refuge: state.refuge,
    windAngle: state.windAngle,
    concealmentZones: state.concealmentZones,
    remainingTime: state.remainingTime,
    predatorHunger: state.predatorHunger,
    flairSeconds: state.flairSeconds,
    deltaSeconds: input.deltaSeconds,
    random: input.random,
  });

  return {
    state: {
      ...state,
      player: frame.player,
      ai: frame.ai,
      remainingTime: frame.remainingTime,
      predatorHunger: frame.predatorHunger,
      flairSeconds: frame.flairSeconds,
      victory: frame.victory,
    },
    frame,
  };
}
