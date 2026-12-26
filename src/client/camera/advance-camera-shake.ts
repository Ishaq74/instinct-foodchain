export interface CameraShakeInput {
  readonly intensity: number;
  readonly deltaSeconds: number;
  readonly speed: number;
  readonly isFlying: boolean;
  /** Random sample in [0, 1), used for the per-frame trigger check. */
  readonly triggerRandom: number;
  /** Random sample in [0, 1), mapped to the signed camera offset. */
  readonly offsetRandom: number;
}

export interface CameraShakeResult {
  readonly intensity: number;
  readonly offset: number;
}

/**
 * Advances the prototype's camera shake by one rendered match frame.
 *
 * A fast grounded player has a dt * 9 chance to reset the shake to 0.06.
 * The intensity is then damped by 0.85 and applied with a uniform signed
 * random offset. Flying animals never trigger new shake impulses.
 */
export function advanceCameraShake(input: CameraShakeInput): CameraShakeResult {
  let intensity = input.intensity;

  if (
    !input.isFlying &&
    input.speed > 7 &&
    input.triggerRandom < input.deltaSeconds * 9
  ) {
    intensity = 0.06;
  }

  intensity *= 0.85;

  return {
    intensity,
    // Avoid exposing JavaScript's signed negative zero when the shake is idle.
    offset: intensity === 0 ? 0 : (input.offsetRandom * 2 - 1) * intensity,
  };
}
