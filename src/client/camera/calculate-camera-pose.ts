export interface CameraPoseInput {
  readonly player: Readonly<{ x: number; y: number; z: number }>;
  readonly eyeHeight: number;
  readonly forwardX: number;
  readonly forwardZ: number;
  readonly pitch: number;
  readonly firstPerson: boolean;
  readonly firstPersonForwardOffset: number;
  readonly isFlying: boolean;
  /** Camera bob and shake combined into one vertical presentation offset. */
  readonly verticalOffset: number;
}

export interface CameraPose {
  readonly position: Readonly<{ x: number; y: number; z: number }>;
  readonly target: Readonly<{ x: number; y: number; z: number }>;
}

/**
 * Reproduces the prototype camera's first- and third-person placement.
 *
 * The camera follows the player's eye height, offsets the first-person view
 * slightly forward, and places the third-person camera six metres behind
 * grounded animals or five metres behind flying animals.
 */
export function calculateCameraPose(input: CameraPoseInput): CameraPose {
  const {
    player,
    eyeHeight,
    forwardX,
    forwardZ,
    pitch,
    firstPerson,
    firstPersonForwardOffset,
    isFlying,
    verticalOffset,
  } = input;
  const viewX = forwardX * Math.cos(pitch);
  const viewY = Math.sin(pitch);
  const viewZ = forwardZ * Math.cos(pitch);

  if (firstPerson) {
    const position = {
      x: player.x + viewX * firstPersonForwardOffset,
      y: player.y + eyeHeight + verticalOffset + viewY * firstPersonForwardOffset,
      z: player.z + viewZ * firstPersonForwardOffset,
    };

    return {
      position,
      target: {
        x: position.x + viewX,
        y: position.y + viewY,
        z: position.z + viewZ,
      },
    };
  }

  const position = {
    x: player.x - viewX * (isFlying ? 5 : 6),
    y: Math.max(
      0.4,
      player.y + eyeHeight + verticalOffset - viewY * (isFlying ? 5 : 6) + 1.2,
    ),
    z: player.z - viewZ * (isFlying ? 5 : 6),
  };

  return {
    position,
    target: {
      x: position.x + viewX,
      y: position.y + viewY - 0.12,
      z: position.z + viewZ,
    },
  };
}
