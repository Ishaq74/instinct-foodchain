/**
 * Adjusts render resolution from sustained requestAnimationFrame timings.
 * This is presentation-only: it never changes simulation ticks or gameplay state.
 */
export interface AdaptiveRenderQualityController {
  readonly scale: number;
  recordFrame(frameDurationMilliseconds: number): number;
}

const FRAME_WINDOW_SIZE = 60;
const SLOW_FRAME_THRESHOLD_MS = 20;
const FAST_FRAME_THRESHOLD_MS = 17.5;
const SLOW_WINDOWS_BEFORE_REDUCTION = 2;
const FAST_WINDOWS_BEFORE_RECOVERY = 6;
const MINIMUM_SCALE = 0.7;
const MAXIMUM_SCALE = 1;
const SCALE_STEP = 0.1;

/**
 * Uses two consecutive slow windows before reducing resolution and six fast
 * windows before restoring it, avoiding visible quality oscillation.
 * Long stalls (for example, returning from a background tab) are ignored.
 */
export function createAdaptiveRenderQualityController(): AdaptiveRenderQualityController {
  let currentScale = MAXIMUM_SCALE;
  let frameCount = 0;
  let accumulatedFrameMilliseconds = 0;
  let slowWindows = 0;
  let fastWindows = 0;

  return {
    get scale() {
      return currentScale;
    },

    recordFrame(frameDurationMilliseconds: number): number {
      if (
        !Number.isFinite(frameDurationMilliseconds) ||
        frameDurationMilliseconds <= 0 ||
        frameDurationMilliseconds > 100
      ) {
        return currentScale;
      }

      frameCount += 1;
      accumulatedFrameMilliseconds += frameDurationMilliseconds;
      if (frameCount < FRAME_WINDOW_SIZE) return currentScale;

      const averageFrameMilliseconds =
        accumulatedFrameMilliseconds / FRAME_WINDOW_SIZE;
      frameCount = 0;
      accumulatedFrameMilliseconds = 0;

      if (averageFrameMilliseconds > SLOW_FRAME_THRESHOLD_MS) {
        slowWindows += 1;
        fastWindows = 0;
        if (slowWindows >= SLOW_WINDOWS_BEFORE_REDUCTION) {
          currentScale = Math.max(
            MINIMUM_SCALE,
            Math.round((currentScale - SCALE_STEP) * 100) / 100,
          );
          slowWindows = 0;
        }
      } else if (averageFrameMilliseconds < FAST_FRAME_THRESHOLD_MS) {
        fastWindows += 1;
        slowWindows = 0;
        if (fastWindows >= FAST_WINDOWS_BEFORE_RECOVERY) {
          currentScale = Math.min(
            MAXIMUM_SCALE,
            Math.round((currentScale + SCALE_STEP) * 100) / 100,
          );
          fastWindows = 0;
        }
      } else {
        slowWindows = 0;
        fastWindows = 0;
      }

      return currentScale;
    },
  };
}
