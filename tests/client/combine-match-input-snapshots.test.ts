import { describe, expect, it } from "vitest";
import type { MatchInputSnapshot } from "@/application/match-input";
import { combineMatchInputSnapshots } from "@/client/combine-match-input-snapshots";

function snapshot(
  moveX = 0,
  moveZ = 0,
  runRequested = false,
  oneShot: MatchInputSnapshot["oneShot"] = {
    cryRequested: false,
    manualFlairRequested: false,
  },
): MatchInputSnapshot {
  return {
    held: { playerMovement: { moveX, moveZ, runRequested } },
    oneShot,
  };
}

describe("combineMatchInputSnapshots", () => {
  it("adds keyboard and touch movement when the combined direction is within unit length", () => {
    const keyboard = snapshot(0.25, 0.1);
    const touch = snapshot(0.5, 0.2);

    const movement = combineMatchInputSnapshots(keyboard, touch).held.playerMovement;
    expect(movement.moveX).toBeCloseTo(0.75);
    expect(movement.moveZ).toBeCloseTo(0.3);
    expect(movement.runRequested).toBe(false);
  });

  it("normalizes combined movement without changing its direction", () => {
    const result = combineMatchInputSnapshots(snapshot(1, 0), snapshot(0, 1));
    const movement = result.held.playerMovement;

    expect(Math.hypot(movement.moveX, movement.moveZ)).toBeCloseTo(1);
    expect(movement.moveX).toBeCloseTo(Math.SQRT1_2);
    expect(movement.moveZ).toBeCloseTo(Math.SQRT1_2);
  });

  it("combines sprint requests from either input source", () => {
    expect(combineMatchInputSnapshots(snapshot(0, 0, true), snapshot()).held.playerMovement.runRequested)
      .toBe(true);
    expect(combineMatchInputSnapshots(snapshot(), snapshot(0, 0, true)).held.playerMovement.runRequested)
      .toBe(true);
  });

  it("keeps keyboard action priority when both sources request an action", () => {
    const keyboardAction = {
      kind: "predator-attack" as const,
      directionX: 1,
      directionY: 0,
      directionZ: 0,
    };
    const touchAction = {
      kind: "prey-dodge" as const,
      dodgeSide: -1 as const,
    };
    const result = combineMatchInputSnapshots(
      snapshot(0, 0, false, {
        playerAction: keyboardAction,
        cryRequested: true,
        manualFlairRequested: false,
      }),
      snapshot(0, 0, false, {
        playerAction: touchAction,
        cryRequested: false,
        manualFlairRequested: true,
      }),
    );

    expect(result.oneShot).toEqual({
      playerAction: keyboardAction,
      cryRequested: true,
      manualFlairRequested: true,
    });
  });

  it("forwards a touch action when the keyboard has none", () => {
    const touchAction = { kind: "prey-dodge" as const, dodgeSide: 1 as const };
    const result = combineMatchInputSnapshots(
      snapshot(),
      snapshot(0, 0, false, {
        playerAction: touchAction,
        cryRequested: false,
        manualFlairRequested: false,
      }),
    );

    expect(result.oneShot.playerAction).toBe(touchAction);
  });

  it("does not mutate either source snapshot", () => {
    const keyboard = snapshot(0.6, 0.2);
    const touch = snapshot(0.6, 0.2);
    const keyboardBefore = structuredClone(keyboard);
    const touchBefore = structuredClone(touch);

    combineMatchInputSnapshots(keyboard, touch);

    expect(keyboard).toEqual(keyboardBefore);
    expect(touch).toEqual(touchBefore);
  });
});
