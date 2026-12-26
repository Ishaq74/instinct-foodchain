import { describe, expect, it } from "vitest";
import { forestPresentation } from "@/client/biomes/forest/forest-presentation";

describe("forestPresentation", () => {
  it("defines independent canopy, understory and forest-floor layers", () => {
    expect(forestPresentation.trees.count).toBe(190);
    expect(forestPresentation.trees.canopyColors.length).toBeGreaterThan(1);
    expect(forestPresentation.understory.shrubCount).toBe(440);
    expect(forestPresentation.understory.fernCount).toBe(280);
    expect(forestPresentation.rocks.count).toBe(150);
    expect(forestPresentation.logs.count).toBe(28);
    expect(forestPresentation.atmosphere.count).toBe(140);
    expect(forestPresentation.wind.amplitude).toBe(0.075);
  });
});
