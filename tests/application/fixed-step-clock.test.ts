import { describe, expect, it } from "vitest";
import {
  advanceFixedStepClock,
  FIXED_STEP_SECONDS,
  MAX_FRAME_DELTA_SECONDS,
} from "@/application/fixed-step-clock";

describe("advanceFixedStepClock", () => {
  it("does not produce a step before one full fixed interval", () => {
    const result = advanceFixedStepClock({
      accumulatorSeconds: 0,
      elapsedSeconds: FIXED_STEP_SECONDS / 2,
    });

    expect(result.steps).toBe(0);
    expect(result.accumulatorSeconds).toBeCloseTo(FIXED_STEP_SECONDS / 2);
    expect(result.interpolationAlpha).toBeCloseTo(0.5);
    expect(result.droppedSeconds).toBe(0);
  });

  it("produces one step when the accumulated time reaches the fixed interval", () => {
    const result = advanceFixedStepClock({
      accumulatorSeconds: FIXED_STEP_SECONDS / 2,
      elapsedSeconds: FIXED_STEP_SECONDS / 2,
    });

    expect(result.steps).toBe(1);
    expect(result.accumulatorSeconds).toBeCloseTo(0);
    expect(result.interpolationAlpha).toBeCloseTo(0);
  });

  it("retains the remainder after producing multiple steps", () => {
    const result = advanceFixedStepClock({
      accumulatorSeconds: 0,
      elapsedSeconds: 0.04,
    });

    expect(result.steps).toBe(2);
    expect(result.accumulatorSeconds).toBeCloseTo(0.04 - 2 * FIXED_STEP_SECONDS);
    expect(result.interpolationAlpha).toBeGreaterThan(0);
    expect(result.interpolationAlpha).toBeLessThan(1);
  });

  it("caps catch-up work at three steps and reports discarded elapsed time", () => {
    const result = advanceFixedStepClock({
      accumulatorSeconds: 0,
      elapsedSeconds: 0.2,
    });

    expect(MAX_FRAME_DELTA_SECONDS).toBe(0.05);
    expect(result.steps).toBe(3);
    expect(result.droppedSeconds).toBeCloseTo(0.15);
    expect(result.accumulatorSeconds).toBeCloseTo(0);
  });

  it("includes the previous remainder when applying the frame delta cap", () => {
    const result = advanceFixedStepClock({
      accumulatorSeconds: FIXED_STEP_SECONDS * 0.9,
      elapsedSeconds: MAX_FRAME_DELTA_SECONDS,
    });

    expect(result.steps).toBe(3);
    expect(result.accumulatorSeconds).toBeCloseTo(FIXED_STEP_SECONDS * 0.9);
  });

  it("rejects an invalid accumulator", () => {
    expect(() => advanceFixedStepClock({
      accumulatorSeconds: FIXED_STEP_SECONDS,
      elapsedSeconds: 0,
    })).toThrow(RangeError);
    expect(() => advanceFixedStepClock({
      accumulatorSeconds: Number.NaN,
      elapsedSeconds: 0,
    })).toThrow(RangeError);
  });

  it("rejects negative or non-finite elapsed time", () => {
    for (const elapsedSeconds of [-0.01, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => advanceFixedStepClock({
        accumulatorSeconds: 0,
        elapsedSeconds,
      })).toThrow(RangeError);
    }
  });
});
