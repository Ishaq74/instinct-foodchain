export const FIXED_STEP_SECONDS = 1 / 60;
// Allow a short catch-up window when rendering falls below 20 FPS without
// letting a single slow frame trigger an unbounded simulation backlog.
export const MAX_FRAME_DELTA_SECONDS = 0.1;

export interface AdvanceFixedStepClockInput {
  readonly accumulatorSeconds: number;
  readonly elapsedSeconds: number;
}

export interface FixedStepClockResult {
  readonly steps: number;
  readonly accumulatorSeconds: number;
  readonly interpolationAlpha: number;
  readonly droppedSeconds: number;
}

/**
 * Converts elapsed wall-clock time into a bounded number of fixed simulation steps.
 * The caller executes the returned number of steps with FIXED_STEP_SECONDS.
 */
export function advanceFixedStepClock(
  input: AdvanceFixedStepClockInput,
): FixedStepClockResult {
  const { accumulatorSeconds, elapsedSeconds } = input;

  if (!Number.isFinite(accumulatorSeconds) || accumulatorSeconds < 0 || accumulatorSeconds >= FIXED_STEP_SECONDS) {
    throw new RangeError("The accumulator must be finite and within one fixed step.");
  }

  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) {
    throw new RangeError("Elapsed time must be a finite, non-negative number.");
  }

  const acceptedSeconds = Math.min(elapsedSeconds, MAX_FRAME_DELTA_SECONDS);
  const totalSeconds = accumulatorSeconds + acceptedSeconds;
  const steps = Math.floor((totalSeconds + Number.EPSILON) / FIXED_STEP_SECONDS);
  const nextAccumulatorSeconds = Math.max(0, totalSeconds - steps * FIXED_STEP_SECONDS);

  return {
    steps,
    accumulatorSeconds: nextAccumulatorSeconds,
    interpolationAlpha: nextAccumulatorSeconds / FIXED_STEP_SECONDS,
    droppedSeconds: elapsedSeconds - acceptedSeconds,
  };
}
