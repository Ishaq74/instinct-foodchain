import { describe, expect, it } from "vitest";
import {
  createMatchTickInput,
  type MatchInputSnapshot,
} from "@/application/match-input";

const movement = {
  moveX: 1,
  moveZ: -1,
  runRequested: true,
} as const;

const action = {
  kind: "predator-attack",
  directionX: 1,
  directionY: 0,
  directionZ: 0,
} as const;

const snapshot: MatchInputSnapshot = {
  held: { playerMovement: movement },
  oneShot: {
    playerAction: action,
    cryRequested: true,
    manualFlairRequested: true,
  },
};

describe("createMatchTickInput", () => {
  it("includes held and one-shot commands on the first tick", () => {
    expect(createMatchTickInput(snapshot, true)).toEqual({
      playerMovement: movement,
      playerAction: action,
      cryRequested: true,
      manualFlairRequested: true,
    });
  });

  it("repeats held commands but excludes one-shot commands on later ticks", () => {
    expect(createMatchTickInput(snapshot, false)).toEqual({
      playerMovement: movement,
      cryRequested: false,
      manualFlairRequested: false,
    });
  });

  it("does not mutate the snapshot when preparing the first tick", () => {
    createMatchTickInput(snapshot, true);

    expect(snapshot.oneShot).toEqual({
      playerAction: action,
      cryRequested: true,
      manualFlairRequested: true,
    });
  });

  it("keeps a pending one-shot command available when no tick is requested", () => {
    // A render that produces zero ticks does not call this function.
    // The immutable snapshot therefore remains available for the next render.
    expect(snapshot.oneShot.playerAction).toBe(action);
    expect(createMatchTickInput(snapshot, true).playerAction).toBe(action);
  });

  it("supports snapshots without an action request", () => {
    const input: MatchInputSnapshot = {
      held: { playerMovement: movement },
      oneShot: {
        cryRequested: false,
        manualFlairRequested: false,
      },
    };

    expect(createMatchTickInput(input, true)).toEqual({
      playerMovement: movement,
      cryRequested: false,
      manualFlairRequested: false,
    });
  });

  it("does not carry one-shot commands to a second tick", () => {
    const firstTick = createMatchTickInput(snapshot, true);
    const secondTick = createMatchTickInput(snapshot, false);

    expect(firstTick.cryRequested).toBe(true);
    expect(secondTick.cryRequested).toBe(false);
    expect(firstTick.manualFlairRequested).toBe(true);
    expect(secondTick.manualFlairRequested).toBe(false);
    expect(secondTick.playerAction).toBeUndefined();
  });
});
