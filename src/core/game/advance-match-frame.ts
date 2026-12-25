import type { AnimalDefinition } from "@/core/types/animal";
import type { ConcealmentZone } from "@/core/perception/is-hidden";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import { advanceAnimalAiFrame } from "@/core/ai/advance-animal-ai-frame";
import type { AnimalActionRequest } from "@/core/movement/advance-animal-frame";
import { advanceAnimalFrame } from "@/core/movement/advance-animal-frame";
import type { AnimalMovementCommand } from "@/core/movement/advance-animal-movement";
import { applyCry } from "@/core/game/apply-cry";
import { advanceMatchTimers } from "@/core/game/advance-match-timers";
import { evaluateVictory } from "@/core/game/evaluate-victory";
import type { VictoryResult } from "@/core/game/evaluate-victory";
import type { ActionInitializationResult } from "@/core/movement/initialize-action";

export type MatchAnimalFrameResult<T extends AiControlledAnimal> =
  Omit<T, keyof AiControlledAnimal> & AiControlledAnimal;

export interface AdvanceMatchFrameInput<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
> {
  readonly player: TPlayer;
  readonly ai: TAi;
  readonly playerDefinition: AnimalDefinition;
  readonly aiDefinition: AnimalDefinition;
  readonly playerMovement: AnimalMovementCommand;
  readonly playerAction?: AnimalActionRequest;
  readonly cryRequested: boolean;
  readonly manualFlairRequested: boolean;
  readonly refuge: Readonly<{ x: number; z: number }>;
  readonly windAngle: number;
  readonly concealmentZones: readonly ConcealmentZone[];
  readonly remainingTime: number;
  readonly predatorHunger: number;
  readonly flairSeconds: number;
  readonly deltaSeconds: number;
  readonly random: () => number;
}

export interface AdvanceMatchFrameResult<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
> {
  readonly player: MatchAnimalFrameResult<TPlayer>;
  readonly ai: MatchAnimalFrameResult<TAi>;
  readonly remainingTime: number;
  readonly predatorHunger: number;
  readonly flairSeconds: number;
  readonly playerAction: ActionInitializationResult | null;
  readonly aiAction: ActionInitializationResult | null;
  readonly cryEmitted: boolean;
  readonly manualFlairActivated: boolean;
  readonly playerPredatorDashPenaltyApplied: boolean;
  readonly aiPredatorDashPenaltyApplied: boolean;
  readonly victory: VictoryResult | null;
}

/**
 * Advances one complete match frame in the order observed in the prototype:
 * player command effects, player movement, AI decision/movement, match timers,
 * then victory evaluation.
 *
 * The caller supplies already-translated commands, definitions, environment
 * data and randomness. This function owns no input devices, audio, rendering,
 * wall clock, or match lifecycle.
 */
export function advanceMatchFrame<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
>(
  input: AdvanceMatchFrameInput<TPlayer, TAi>,
): AdvanceMatchFrameResult<TPlayer, TAi> {
  const {
    player,
    ai,
    playerDefinition,
    aiDefinition,
    playerMovement,
    playerAction,
    cryRequested,
    manualFlairRequested,
    refuge,
    windAngle,
    concealmentZones,
    remainingTime,
    predatorHunger,
    flairSeconds,
    deltaSeconds,
    random,
  } = input;

  if (playerDefinition.role === aiDefinition.role) {
    throw new Error("A match requires one predator and one prey.");
  }

  if (deltaSeconds <= 0) {
    throw new Error("A match frame requires a positive delta.");
  }

  let playerBeforeMovement: AiControlledAnimal = player;
  let aiBeforeMovement: AiControlledAnimal = ai;
  let nextFlairSeconds = flairSeconds;
  let cryEmitted = false;

  if (cryRequested) {
    const cry = applyCry({
      animal: playerBeforeMovement,
      opponent: aiBeforeMovement,
      definition: { id: playerDefinition.id },
      flairSeconds: nextFlairSeconds,
    });

    playerBeforeMovement = cry.animal;
    aiBeforeMovement = cry.opponent;
    nextFlairSeconds = cry.flairSeconds;
    cryEmitted = cry.emitted;
  }

  // In update(), KeyF is handled after KeyE and therefore overrides the cry's
  // minimum two-second flair with exactly three seconds when both are pressed.
  if (manualFlairRequested) {
    nextFlairSeconds = 3;
  }

  const playerFrame = advanceAnimalFrame({
    animal: playerBeforeMovement,
    definition: playerDefinition,
    movement: playerMovement,
    action: playerAction,
    hunger: predatorHunger,
    deltaSeconds,
  });

  // think(o, me, dt) runs after move(me, ...), so AI perception must receive
  // the player's updated position and speed from this frame.
  const aiFrame = advanceAnimalAiFrame({
    animal: aiBeforeMovement,
    opponent: {
      x: playerFrame.animal.x,
      y: playerFrame.animal.y,
      z: playerFrame.animal.z,
      speed: playerFrame.animal.speed,
      canFly: playerDefinition.canFly,
      dashRemainingSeconds: playerFrame.animal.dashRemainingSeconds,
    },
    definition: aiDefinition,
    refuge,
    windAngle,
    concealmentZones,
    hunger: playerFrame.hunger,
    deltaSeconds,
    random,
  });

  const timers = advanceMatchTimers({
    remainingTime,
    predatorHunger: aiFrame.hunger,
    flairSeconds: nextFlairSeconds,
    deltaSeconds,
  });

  const predator =
    playerDefinition.role === "predator"
      ? playerFrame.animal
      : aiFrame.animal;
  const prey =
    playerDefinition.role === "prey"
      ? playerFrame.animal
      : aiFrame.animal;

  const victory = evaluateVictory({
    predator,
    prey,
    refuge,
    remainingTime: timers.remainingTime,
    predatorHunger: timers.predatorHunger,
  });

  return {
    player: { ...player, ...playerFrame.animal },
    ai: { ...ai, ...aiFrame.animal },
    remainingTime: timers.remainingTime,
    predatorHunger: timers.predatorHunger,
    flairSeconds: timers.flairSeconds,
    playerAction: playerFrame.action,
    aiAction: aiFrame.action,
    cryEmitted,
    manualFlairActivated: manualFlairRequested,
    playerPredatorDashPenaltyApplied:
      playerFrame.predatorDashPenaltyApplied,
    aiPredatorDashPenaltyApplied: aiFrame.predatorDashPenaltyApplied,
    victory,
  };
}
