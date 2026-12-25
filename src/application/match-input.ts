import type { AnimalActionRequest } from "@/core/movement/advance-animal-frame";
import type { AnimalMovementCommand } from "@/core/movement/advance-animal-movement";

/** Inputs that remain active for every simulation tick. */
export interface MatchHeldInput {
  readonly playerMovement: AnimalMovementCommand;
}

/** Inputs that must be consumed by one simulation tick only. */
export interface MatchOneShotInput {
  readonly playerAction?: AnimalActionRequest;
  readonly cryRequested: boolean;
  readonly manualFlairRequested: boolean;
}

/**
 * Snapshot collected by the Client for the next available simulation tick(s).
 *
 * The Client keeps this snapshot's one-shot commands pending until at least
 * one tick is executed. It then marks only the first tick as their consumer.
 */
export interface MatchInputSnapshot {
  readonly held: MatchHeldInput;
  readonly oneShot: MatchOneShotInput;
}

/** Exact input shape accepted by one Application/Core match advance. */
export interface MatchTickInput extends MatchHeldInput {
  readonly playerAction?: AnimalActionRequest;
  readonly cryRequested: boolean;
  readonly manualFlairRequested: boolean;
}

/**
 * Creates the input for one fixed simulation tick.
 *
 * Held input is copied to every tick. One-shot commands are included only
 * when isFirstTick is true. Calling this function does not mutate or consume
 * the snapshot; in particular, a zero-step render must leave it pending.
 */
export function createMatchTickInput(
  snapshot: MatchInputSnapshot,
  isFirstTick: boolean,
): MatchTickInput {
  const { held, oneShot } = snapshot;

  return {
    ...held,
    ...(isFirstTick && oneShot.playerAction !== undefined
      ? { playerAction: oneShot.playerAction }
      : {}),
    cryRequested: isFirstTick && oneShot.cryRequested,
    manualFlairRequested: isFirstTick && oneShot.manualFlairRequested,
  };
}
