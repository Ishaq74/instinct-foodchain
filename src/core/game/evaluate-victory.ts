import { horizontalDistance } from "@/core/math/horizontal-distance";

export type WinningTeam = "predator" | "prey";

export type VictoryReason =
  | "prey-captured"
  | "prey-reached-refuge"
  | "time-expired"
  | "predator-starved";

export interface VictoryAnimal {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly dashRemainingSeconds: number;
}

export interface VictoryInput {
  readonly predator: VictoryAnimal;
  readonly prey: VictoryAnimal;
  readonly refuge: Readonly<{ x: number; z: number }>;
  readonly remainingTime: number;
  readonly predatorHunger: number;
}

export interface VictoryResult {
  readonly winner: WinningTeam;
  readonly reason: VictoryReason;
}

/**
 * Evaluates the prototype's end-of-game conditions in their historical order.
 *
 * This function only decides whether the game has ended. Advancing the clock,
 * increasing hunger, stopping the simulation, and presenting the result remain
 * responsibilities of the caller.
 */
export function evaluateVictory(
  input: VictoryInput,
): VictoryResult | null {
  const { predator, prey, refuge, remainingTime, predatorHunger } = input;
  const captureDistance = predator.dashRemainingSeconds > 0 ? 2 : 1.1;

  if (
    horizontalDistance(predator, prey) < captureDistance &&
    Math.abs(predator.y - prey.y) < 1.8 &&
    !(prey.dashRemainingSeconds > 0)
  ) {
    return { winner: "predator", reason: "prey-captured" };
  }

  if (horizontalDistance(prey, refuge) < 3) {
    return { winner: "prey", reason: "prey-reached-refuge" };
  }

  if (remainingTime <= 0) {
    return { winner: "prey", reason: "time-expired" };
  }

  if (predatorHunger >= 100) {
    return { winner: "prey", reason: "predator-starved" };
  }

  return null;
}
