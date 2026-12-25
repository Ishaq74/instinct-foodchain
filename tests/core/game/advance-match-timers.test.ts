import { describe, expect, it } from "vitest";
import { advanceMatchTimers } from "@/core/game/advance-match-timers";

const baseInput = {
  remainingTime: 90,
  predatorHunger: 15,
  flairSeconds: 0,
  deltaSeconds: 1,
};

describe("advanceMatchTimers", () => {
  it("decreases the remaining match time by the frame delta", () => {
    expect(advanceMatchTimers(baseInput).remainingTime).toBe(89);
  });

  it("increases predator hunger by half a point per second", () => {
    expect(advanceMatchTimers(baseInput).predatorHunger).toBe(15.5);
  });

  it("decreases an active flair signal by the frame delta", () => {
    expect(advanceMatchTimers({
      ...baseInput,
      flairSeconds: 3,
      deltaSeconds: 0.25,
    }).flairSeconds).toBe(2.75);
  });

  it("does not let the flair duration become negative", () => {
    expect(advanceMatchTimers({
      ...baseInput,
      flairSeconds: 0.1,
      deltaSeconds: 0.5,
    }).flairSeconds).toBe(0);
  });

  it("does not cap remaining time at zero", () => {
    expect(advanceMatchTimers({
      ...baseInput,
      remainingTime: 0.1,
      deltaSeconds: 0.5,
    }).remainingTime).toBe(-0.4);
  });

  it("does not cap predator hunger at one hundred", () => {
    expect(advanceMatchTimers({
      ...baseInput,
      predatorHunger: 99.9,
      deltaSeconds: 1,
    }).predatorHunger).toBe(100.4);
  });

  it("preserves all values for a zero-length frame", () => {
    expect(advanceMatchTimers({
      ...baseInput,
      deltaSeconds: 0,
    })).toEqual({
      remainingTime: 90,
      predatorHunger: 15,
      flairSeconds: 0,
    });
  });

  it("does not mutate the input", () => {
    const input = { ...baseInput, flairSeconds: 3 };

    advanceMatchTimers(input);

    expect(input).toEqual({
      remainingTime: 90,
      predatorHunger: 15,
      flairSeconds: 3,
      deltaSeconds: 1,
    });
  });
});
