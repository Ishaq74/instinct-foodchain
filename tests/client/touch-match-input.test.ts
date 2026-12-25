import { describe, expect, it, vi } from "vitest";
import { TouchMatchInput } from "@/client/touch-match-input";

describe("TouchMatchInput", () => {
  it("translates an upward joystick movement into forward movement", () => {
    const input = new TouchMatchInput();
    input.setJoystickOffset(0, -42);

    expect(input.createSnapshot(0).held.playerMovement).toEqual({
      moveX: 0,
      moveZ: 1,
      runRequested: false,
    });
  });

  it("translates joystick movement relative to camera yaw", () => {
    const input = new TouchMatchInput();
    input.setJoystickOffset(0, -42);

    const movement = input.createSnapshot(Math.PI / 2).held.playerMovement;
    expect(movement.moveX).toBeCloseTo(1);
    expect(movement.moveZ).toBeCloseTo(0);
  });

  it("clamps diagonal joystick input to unit magnitude", () => {
    const input = new TouchMatchInput();
    input.setJoystickOffset(100, -100);

    const { moveX, moveZ } = input.createSnapshot(0).held.playerMovement;
    expect(Math.hypot(moveX, moveZ)).toBeCloseTo(1);
  });

  it("ignores joystick movement inside the dead zone", () => {
    const input = new TouchMatchInput();
    input.setJoystickOffset(3, -3);

    expect(input.createSnapshot(0).held.playerMovement).toEqual({
      moveX: 0,
      moveZ: 0,
      runRequested: false,
    });
  });

  it("rejects invalid joystick configuration and coordinates", () => {
    const input = new TouchMatchInput();

    expect(() => input.setJoystickOffset(Number.NaN, 0)).toThrow(RangeError);
    expect(() => input.setJoystickOffset(0, 0, 0)).toThrow(RangeError);
    expect(() => input.setJoystickOffset(0, 0, 42, 1)).toThrow(RangeError);
  });

  it("keeps sprint active until the touch control is released", () => {
    const input = new TouchMatchInput();
    input.setRunPressed(true);
    expect(input.createSnapshot(0).held.playerMovement.runRequested).toBe(true);

    input.setRunPressed(false);
    expect(input.createSnapshot(0).held.playerMovement.runRequested).toBe(false);
  });

  it("retains cry and flair commands until one simulation tick consumes them", () => {
    const input = new TouchMatchInput();
    input.pressCommand("cry");
    input.pressCommand("flair");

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

  it("creates a touch action once while one is already pending", () => {
    const input = new TouchMatchInput();
    const action = {
      kind: "prey-dodge" as const,
      dodgeSide: 1 as const,
    };
    const firstFactory = vi.fn(() => action);
    const secondFactory = vi.fn(() => ({
      kind: "prey-dodge" as const,
      dodgeSide: -1 as const,
    }));

    expect(input.pressAction(firstFactory)).toBe(true);
    expect(input.pressAction(secondFactory)).toBe(false);
    expect(firstFactory).toHaveBeenCalledOnce();
    expect(secondFactory).not.toHaveBeenCalled();
    expect(input.createSnapshot(0).oneShot.playerAction).toBe(action);
  });

  it("consumes view toggles independently from simulation ticks", () => {
    const input = new TouchMatchInput();
    input.pressCommand("view");

    expect(input.consumeViewToggleRequest()).toBe(true);
    expect(input.consumeViewToggleRequest()).toBe(false);
  });

  it("releases held controls without discarding pending one-shot commands", () => {
    const input = new TouchMatchInput();
    input.setJoystickOffset(0, -42);
    input.setRunPressed(true);
    input.pressCommand("cry");

    input.releaseHeldControls();

    expect(input.createSnapshot(0).held.playerMovement).toEqual({
      moveX: 0,
      moveZ: 0,
      runRequested: false,
    });
    expect(input.createSnapshot(0).oneShot.cryRequested).toBe(true);
  });

  it("resets held controls and pending commands when leaving a match", () => {
    const input = new TouchMatchInput();
    input.setJoystickOffset(0, -42);
    input.setRunPressed(true);
    input.pressCommand("cry");
    input.pressCommand("view");

    input.reset();

    expect(input.createSnapshot(0)).toEqual({
      held: {
        playerMovement: {
          moveX: 0,
          moveZ: 0,
          runRequested: false,
        },
      },
      oneShot: {
        cryRequested: false,
        manualFlairRequested: false,
      },
    });
    expect(input.consumeViewToggleRequest()).toBe(false);
  });
});
