import type { AnimalActionRequest } from "@/core/movement/advance-animal-frame";
import type { MatchInputSnapshot } from "@/application/match-input";

const DEFAULT_JOYSTICK_RADIUS = 42;
const DEFAULT_DEAD_ZONE = 0.12;

export type TouchOneShotCommand = "cry" | "flair" | "view";

/**
 * Converts touch gestures into the same Application input contract as the
 * keyboard adapter. It has no DOM dependency; the browser layer forwards
 * normalized joystick offsets and button presses.
 */
export class TouchMatchInput {
  private joystickX = 0;
  private joystickY = 0;
  private runRequested = false;
  private pendingAction: AnimalActionRequest | undefined;
  private cryRequested = false;
  private manualFlairRequested = false;
  private viewToggleRequested = false;

  /**
   * Stores a joystick offset in CSS pixels. Values outside the stick radius
   * are clamped, then converted to a normalized -1..1 range.
   */
  setJoystickOffset(
    offsetX: number,
    offsetY: number,
    radius = DEFAULT_JOYSTICK_RADIUS,
    deadZone = DEFAULT_DEAD_ZONE,
  ): void {
    if (
      !Number.isFinite(offsetX) ||
      !Number.isFinite(offsetY) ||
      !Number.isFinite(radius) ||
      radius <= 0 ||
      !Number.isFinite(deadZone) ||
      deadZone < 0 ||
      deadZone >= 1
    ) {
      throw new RangeError("Joystick offsets and configuration must be finite and valid.");
    }

    const distance = Math.hypot(offsetX, offsetY);
    const clampedDistance = Math.min(distance, radius);
    const normalizedDistance = clampedDistance / radius;

    if (normalizedDistance <= deadZone || distance === 0) {
      this.joystickX = 0;
      this.joystickY = 0;
      return;
    }

    const scale = ((normalizedDistance - deadZone) / (1 - deadZone)) / distance;
    this.joystickX = (offsetX * scale);
    this.joystickY = (offsetY * scale);
    const magnitude = Math.hypot(this.joystickX, this.joystickY);
    if (magnitude > 1) {
      this.joystickX /= magnitude;
      this.joystickY /= magnitude;
    }
  }

  setRunPressed(pressed: boolean): void {
    this.runRequested = pressed;
  }

  pressAction(createAction: () => AnimalActionRequest): boolean {
    if (this.pendingAction !== undefined) return false;
    this.pendingAction = createAction();
    return true;
  }

  pressCommand(command: TouchOneShotCommand): void {
    switch (command) {
      case "cry":
        this.cryRequested = true;
        break;
      case "flair":
        this.manualFlairRequested = true;
        break;
      case "view":
        this.viewToggleRequested = true;
        break;
    }
  }

  /** Releases continuous touch controls after pointer cancellation or blur. */
  releaseHeldControls(): void {
    this.joystickX = 0;
    this.joystickY = 0;
    this.runRequested = false;
  }

  /** Clears held controls and pending commands when leaving a match. */
  reset(): void {
    this.releaseHeldControls();
    this.consumeOneShot();
    this.consumeViewToggleRequest();
  }

  createSnapshot(cameraYaw: number): MatchInputSnapshot {
    const forward = -this.joystickY;
    const sideways = this.joystickX;
    const sinYaw = Math.sin(cameraYaw);
    const cosYaw = Math.cos(cameraYaw);

    const rawMoveX = sinYaw * forward - cosYaw * sideways;
    const rawMoveZ = cosYaw * forward + sinYaw * sideways;

    return {
      held: {
        playerMovement: {
          // Avoid exposing JavaScript's negative zero in the input contract.
          moveX: rawMoveX === 0 ? 0 : rawMoveX,
          moveZ: rawMoveZ === 0 ? 0 : rawMoveZ,
          runRequested: this.runRequested,
        },
      },
      oneShot: {
        ...(this.pendingAction === undefined
          ? {}
          : { playerAction: this.pendingAction }),
        cryRequested: this.cryRequested,
        manualFlairRequested: this.manualFlairRequested,
      },
    };
  }

  /** Call only after the Client adapter reports that a simulation tick ran. */
  consumeOneShot(): void {
    this.pendingAction = undefined;
    this.cryRequested = false;
    this.manualFlairRequested = false;
  }

  consumeViewToggleRequest(): boolean {
    const requested = this.viewToggleRequested;
    this.viewToggleRequested = false;
    return requested;
  }
}
