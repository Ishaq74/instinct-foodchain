import type { AnimalActionRequest } from "@/core/movement/advance-animal-frame";
import type { AnimalRole } from "@/core/types/animal";
import type { MatchInputSnapshot } from "@/application/match-input";

const FORWARD_KEYS = ["KeyW", "KeyZ", "ArrowUp"] as const;
const BACKWARD_KEYS = ["KeyS", "ArrowDown"] as const;
const LEFT_KEYS = ["KeyA", "KeyQ", "ArrowLeft"] as const;
const RIGHT_KEYS = ["KeyD", "ArrowRight"] as const;
const RUN_KEYS = ["ShiftLeft", "ShiftRight"] as const;

export interface KeyboardMovementKeys {
  forward: readonly string[];
  backward: readonly string[];
  left: readonly string[];
  right: readonly string[];
  run: readonly string[];
}

const DEFAULT_MOVEMENT_KEYS: KeyboardMovementKeys = {
  forward: FORWARD_KEYS,
  backward: BACKWARD_KEYS,
  left: LEFT_KEYS,
  right: RIGHT_KEYS,
  run: RUN_KEYS,
};

function isPressed(
  pressedKeys: ReadonlySet<string>,
  candidates: readonly string[],
): boolean {
  return candidates.some((key) => pressedKeys.has(key));
}

/**
 * Converts physical keyboard state into the Application input contract.
 *
 * The class has no DOM dependency: a browser event adapter forwards key codes
 * to pressKey()/releaseKey(). One-shot commands remain buffered until the
 * caller confirms that advanceClientMatchFrame() consumed them.
 */
export class KeyboardMatchInput {
  private readonly pressedKeys = new Set<string>();

  constructor(
    private readonly movementKeys: KeyboardMovementKeys = DEFAULT_MOVEMENT_KEYS,
  ) {}
  private pendingAction: AnimalActionRequest | undefined;
  private cryRequested = false;
  private manualFlairRequested = false;
  private viewToggleRequested = false;

  /**
   * Records a key press once. The action factory is evaluated only for the
   * first pending Space press, so retries before a simulation tick keep the
   * same direction or dodge side.
   */
  pressKey(
    code: string,
    createAction?: () => AnimalActionRequest,
  ): boolean {
    if (this.pressedKeys.has(code)) {
      return false;
    }

    const actionFactory = createAction;
    if (code === "Space" && this.pendingAction === undefined && actionFactory === undefined) {
      throw new Error("A Space press requires an action factory.");
    }

    this.pressedKeys.add(code);

    switch (code) {
      case "Space":
        if (this.pendingAction === undefined && actionFactory !== undefined) {
          this.pendingAction = actionFactory();
        }
        break;
      case "KeyE":
        this.cryRequested = true;
        break;
      case "KeyF":
        this.manualFlairRequested = true;
        break;
      case "KeyV":
        this.viewToggleRequested = true;
        break;
    }

    return true;
  }

  releaseKey(code: string): void {
    this.pressedKeys.delete(code);
  }

  /** Releases movement keys after window blur or document suspension. */
  releaseAllHeldKeys(): void {
    this.pressedKeys.clear();
  }

  /**
   * Returns a fresh snapshot. Camera yaw is presentation state and is used
   * only to translate forward/sideways keyboard intent into world X/Z axes.
   */
  createSnapshot(cameraYaw: number): MatchInputSnapshot {
    const forward =
      Number(isPressed(this.pressedKeys, this.movementKeys.forward)) -
      Number(isPressed(this.pressedKeys, this.movementKeys.backward));
    const sideways =
      Number(isPressed(this.pressedKeys, this.movementKeys.right)) -
      Number(isPressed(this.pressedKeys, this.movementKeys.left));
    const sinYaw = Math.sin(cameraYaw);
    const cosYaw = Math.cos(cameraYaw);

    return {
      held: {
        playerMovement: {
          moveX: sinYaw * forward - cosYaw * sideways,
          moveZ: cosYaw * forward + sinYaw * sideways,
          runRequested: isPressed(this.pressedKeys, this.movementKeys.run),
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

  /** Call only when the Client adapter reports oneShotConsumed === true. */
  consumeOneShot(): void {
    this.pendingAction = undefined;
    this.cryRequested = false;
    this.manualFlairRequested = false;
  }

  /** View changes are presentation-only and do not wait for a Core tick. */
  consumeViewToggleRequest(): boolean {
    const requested = this.viewToggleRequested;
    this.viewToggleRequested = false;
    return requested;
  }
}

/** Creates the player action using the role-specific historical behavior. */
export function createPlayerAction(
  role: AnimalRole,
  aim: Readonly<{ x: number; y: number; z: number }>,
  random: () => number,
): AnimalActionRequest {
  if (role === "predator") {
    return {
      kind: "predator-attack",
      directionX: aim.x,
      directionY: aim.y,
      directionZ: aim.z,
    };
  }

  return {
    kind: "prey-dodge",
    dodgeSide: random() < 0.5 ? 1 : -1,
  };
}
