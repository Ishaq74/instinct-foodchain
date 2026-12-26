import { describe, expect, it } from "vitest";
import { prairiePresentation } from "@/client/biomes/prairie/prairie-presentation";

describe("prairiePresentation", () => {
  it("defines independent meadow layers and atmosphere", () => {
    expect(prairiePresentation.grass.count).toBe(9000);
    expect(prairiePresentation.grass.tallBladeCount).toBe(6500);
    expect(prairiePresentation.trees.count).toBe(45);
    expect(prairiePresentation.hedgerow.count).toBeGreaterThan(0);
    expect(prairiePresentation.flowers.colors.length).toBe(4);
    expect(prairiePresentation.rocks.count).toBeGreaterThan(0);
    expect(prairiePresentation.hills.count).toBeGreaterThan(0);
    expect(prairiePresentation.atmosphere.count).toBe(220);
    expect(prairiePresentation.wind.amplitude).toBe(0.13);
  });
});
