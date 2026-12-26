import { describe, expect, it } from "vitest";
import { createAdaptiveRenderQualityController } from "@/client/graphics/adaptive-render-quality";

describe("createAdaptiveRenderQualityController", () => {
  it("reduces render resolution only after two consecutive slow windows", () => {
    const quality = createAdaptiveRenderQualityController();

    for (let frame = 0; frame < 119; frame += 1) {
      quality.recordFrame(25);
    }
    expect(quality.scale).toBe(1);

    quality.recordFrame(25);
    expect(quality.scale).toBe(0.9);
  });

  it("ignores invalid timings and long stalls", () => {
    const quality = createAdaptiveRenderQualityController();

    quality.recordFrame(Number.NaN);
    quality.recordFrame(0);
    quality.recordFrame(-1);
    quality.recordFrame(101);
    for (let frame = 0; frame < 120; frame += 1) {
      quality.recordFrame(25);
    }

    expect(quality.scale).toBe(0.9);
  });

  it("recovers resolution more slowly after six consecutive fast windows", () => {
    const quality = createAdaptiveRenderQualityController();

    for (let frame = 0; frame < 120; frame += 1) {
      quality.recordFrame(25);
    }
    expect(quality.scale).toBe(0.9);

    for (let frame = 0; frame < 359; frame += 1) {
      quality.recordFrame(15);
    }
    expect(quality.scale).toBe(0.9);

    quality.recordFrame(15);
    expect(quality.scale).toBe(1);
  });

  it("never lowers render resolution below its minimum", () => {
    const quality = createAdaptiveRenderQualityController();

    for (let frame = 0; frame < 1_200; frame += 1) {
      quality.recordFrame(25);
    }

    expect(quality.scale).toBe(0.7);
  });
});
