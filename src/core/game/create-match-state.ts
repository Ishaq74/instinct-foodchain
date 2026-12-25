import type { AnimalDefinition } from "@/core/types/animal";
import type { ConcealmentZone } from "@/core/perception/is-hidden";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import type { VictoryResult } from "@/core/game/evaluate-victory";

export const INITIAL_MATCH_TIME_SECONDS = 90;
export const INITIAL_PREDATOR_HUNGER = 15;

export interface CreateMatchStateInput<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
> {
  readonly player: TPlayer;
  readonly ai: TAi;
  readonly playerDefinition: AnimalDefinition;
  readonly aiDefinition: AnimalDefinition;
  readonly refuge: Readonly<{ x: number; z: number }>;
  readonly windAngle: number;
  readonly concealmentZones: readonly ConcealmentZone[];
}

export interface MatchState<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
> {
  readonly player: TPlayer;
  readonly ai: TAi;
  readonly playerDefinition: AnimalDefinition;
  readonly aiDefinition: AnimalDefinition;
  readonly refuge: Readonly<{ x: number; z: number }>;
  readonly windAngle: number;
  readonly concealmentZones: readonly ConcealmentZone[];
  readonly remainingTime: number;
  readonly predatorHunger: number;
  readonly flairSeconds: number;
  readonly victory: VictoryResult | null;
}

/**
 * Creates the logical starting state of a match.
 *
 * Positions, refuge, wind and concealment zones are supplied by the caller:
 * world generation and random placement remain outside this Core factory.
 * Initial match timers reproduce start() in the historical prototype.
 */
export function createMatchState<
  TPlayer extends AiControlledAnimal,
  TAi extends AiControlledAnimal,
>(
  input: CreateMatchStateInput<TPlayer, TAi>,
): MatchState<TPlayer, TAi> {
  const {
    player,
    ai,
    playerDefinition,
    aiDefinition,
    refuge,
    windAngle,
    concealmentZones,
  } = input;

  if (playerDefinition.role === aiDefinition.role) {
    throw new Error("A match requires one predator and one prey.");
  }

  return {
    player,
    ai,
    playerDefinition,
    aiDefinition,
    refuge,
    windAngle,
    concealmentZones,
    remainingTime: INITIAL_MATCH_TIME_SECONDS,
    predatorHunger: INITIAL_PREDATOR_HUNGER,
    flairSeconds: 0,
    victory: null,
  };
}
