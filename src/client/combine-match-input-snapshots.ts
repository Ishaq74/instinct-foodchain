import type { MatchInputSnapshot } from "@/application/match-input";

/**
 * Combines keyboard and touch snapshots into the single input consumed by the
 * simulation. Movement is added then normalized; simultaneous one-shot
 * actions keep keyboard priority, matching the previous application behavior.
 */
export function combineMatchInputSnapshots(
  keyboardSnapshot: MatchInputSnapshot,
  touchSnapshot: MatchInputSnapshot,
): MatchInputSnapshot {
  let moveX =
    keyboardSnapshot.held.playerMovement.moveX +
    touchSnapshot.held.playerMovement.moveX;
  let moveZ =
    keyboardSnapshot.held.playerMovement.moveZ +
    touchSnapshot.held.playerMovement.moveZ;
  const magnitude = Math.hypot(moveX, moveZ);
  if (magnitude > 1) {
    moveX /= magnitude;
    moveZ /= magnitude;
  }

  return {
    held: {
      playerMovement: {
        moveX,
        moveZ,
        runRequested:
          keyboardSnapshot.held.playerMovement.runRequested ||
          touchSnapshot.held.playerMovement.runRequested,
      },
    },
    oneShot: {
      ...(keyboardSnapshot.oneShot.playerAction === undefined
        ? touchSnapshot.oneShot.playerAction === undefined
          ? {}
          : { playerAction: touchSnapshot.oneShot.playerAction }
        : { playerAction: keyboardSnapshot.oneShot.playerAction }),
      cryRequested:
        keyboardSnapshot.oneShot.cryRequested ||
        touchSnapshot.oneShot.cryRequested,
      manualFlairRequested:
        keyboardSnapshot.oneShot.manualFlairRequested ||
        touchSnapshot.oneShot.manualFlairRequested,
    },
  };
}
