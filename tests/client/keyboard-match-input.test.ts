import { describe, expect, it, vi } from "vitest";
import {
  createPlayerAction,
  KeyboardMatchInput,
} from "@/client/keyboard-match-input";

describe("KeyboardMatchInput", () => {
  it("translates movement relative to camera yaw", () => {
    const input = new KeyboardMatchInput();
    input.pressKey("KeyW");
    input.pressKey("KeyD");

    const snapshot = input.createSnapshot(0);

    expect(snapshot.held.playerMovement).toEqual({
      moveX: -1,
      moveZ: 1,
      runRequested: false,
    });
  });

  it("supports AZERTY ZQSD movement aliases", () => {
    const input = new KeyboardMatchInput();
    input.pressKey("KeyZ");
    input.pressKey("KeyQ");

    expect(input.createSnapshot(0).held.playerMovement).toEqual({
      moveX: -1,
      moveZ: 1,
      runRequested: false,
    });
  });

  it("keeps sprint active while either Shift key is held", () => {
    const input = new KeyboardMatchInput();
    input.pressKey("ShiftLeft");
    input.pressKey("ShiftRight");
    input.releaseKey("ShiftLeft");

    expect(input.createSnapshot(0).held.playerMovement.runRequested).toBe(true);
    input.releaseKey("ShiftRight");
    expect(input.createSnapshot(0).held.playerMovement.runRequested).toBe(false);
  });

  it("ignores repeated keydown events for one-shot commands", () => {
    const input = new KeyboardMatchInput();
    const createAction = vi.fn(() => ({
      kind: "predator-attack" as const,
      directionX: 0,
      directionY: 0,
      directionZ: 1,
    }));

    expect(input.pressKey("Space", createAction)).toBe(true);
    expect(input.pressKey("Space", createAction)).toBe(false);
    expect(createAction).toHaveBeenCalledOnce();
  });

  it("rejects Space without an action factory without leaving the key pressed", () => {
    const input = new KeyboardMatchInput();

    expect(() => input.pressKey("Space")).toThrow("A Space press requires an action factory.");
    expect(input.createSnapshot(0).held.playerMovement).toEqual({
      moveX: 0,
      moveZ: 0,
      runRequested: false,
    });
  });

  it("retains one-shot commands until the caller consumes them", () => {
    const input = new KeyboardMatchInput();
    input.pressKey("KeyE");
    input.pressKey("KeyF");

    expect(input.createSnapshot(0).oneShot).toEqual({
      cryRequested: true,
      manualFlairRequested: true,
    });
    expect(input.createSnapshot(0).oneShot).toEqual({
      cryRequested: true,
      manualFlairRequested: true,
    });

    input.consumeOneShot();

    expect(input.createSnapshot(0).oneShot).toEqual({
      cryRequested: false,
      manualFlairRequested: false,
    });
  });

  it("keeps the original action when a second Space press occurs before a tick", () => {
    const input = new KeyboardMatchInput();
    const firstAction = {
      kind: "predator-attack" as const,
      directionX: 1,
      directionY: 0,
      directionZ: 0,
    };
    input.pressKey("Space", () => firstAction);
    input.releaseKey("Space");
    input.pressKey("Space", () => ({
      kind: "predator-attack",
      directionX: 0,
      directionY: 0,
      directionZ: 1,
    }));

    expect(input.createSnapshot(0).oneShot.playerAction).toBe(firstAction);
  });

  it("releases held keys without discarding pending one-shot commands", () => {
    const input = new KeyboardMatchInput();
    input.pressKey("KeyW");
    input.pressKey("KeyE");
    input.releaseAllHeldKeys();

    const snapshot = input.createSnapshot(0);
    expect(snapshot.held.playerMovement.moveZ).toBe(0);
    expect(snapshot.oneShot.cryRequested).toBe(true);
  });

  it("consumes view toggles independently from simulation ticks", () => {
    const input = new KeyboardMatchInput();
    input.pressKey("KeyV");

    expect(input.consumeViewToggleRequest()).toBe(true);
    expect(input.consumeViewToggleRequest()).toBe(false);
    expect(input.createSnapshot(0).oneShot).toEqual({
      cryRequested: false,
      manualFlairRequested: false,
    });
  });
});

describe("createPlayerAction", () => {
  it("uses the supplied aim direction for a predator attack", () => {
    const random = vi.fn(() => 0.9);

    expect(createPlayerAction("predator", { x: 0.2, y: -0.3, z: 0.9 }, random)).toEqual({
      kind: "predator-attack",
      directionX: 0.2,
      directionY: -0.3,
      directionZ: 0.9,
    });
    expect(random).not.toHaveBeenCalled();
  });

  it("uses one injected random draw for a prey dodge side", () => {
    const random = vi.fn(() => 0.2);

    expect(createPlayerAction("prey", { x: 0, y: 0, z: 1 }, random)).toEqual({
      kind: "prey-dodge",
      dodgeSide: 1,
    });
    expect(random).toHaveBeenCalledOnce();
  });
});
