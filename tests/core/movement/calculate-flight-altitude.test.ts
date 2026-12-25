import { describe, expect, it } from "vitest";
import { calculateFlightAltitude } from "@/core/movement/calculate-flight-altitude";

describe("calculateFlightAltitude", () => {
  it("climbs toward altitude 14 at no more than 6 units per second", () => {
    expect(
      calculateFlightAltitude({ altitude: 10, deltaSeconds: 0.5 }),
    ).toBe(13);
  });

  it("descends toward altitude 14 at no more than 6 units per second", () => {
    expect(
      calculateFlightAltitude({ altitude: 20, deltaSeconds: 0.5 }),
    ).toBe(17);
  });

  it("reaches altitude 14 when the remaining difference fits in the frame", () => {
    expect(
      calculateFlightAltitude({ altitude: 13, deltaSeconds: 0.5 }),
    ).toBe(14);
  });

  it("does not move an animal already at altitude 14", () => {
    expect(
      calculateFlightAltitude({ altitude: 14, deltaSeconds: 0.5 }),
    ).toBe(14);
  });

  it("does not overshoot altitude 14 when the frame delta is large", () => {
    expect(
      calculateFlightAltitude({ altitude: 2, deltaSeconds: 5 }),
    ).toBe(14);
  });

  it("uses the frame delta proportionally", () => {
    expect(
      calculateFlightAltitude({ altitude: 14, deltaSeconds: 0.25 }),
    ).toBe(14);
    expect(
      calculateFlightAltitude({ altitude: 0, deltaSeconds: 0.25 }),
    ).toBe(1.5);
  });
});
