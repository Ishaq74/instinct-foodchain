import { describe, expect, it } from "vitest";
import { savannaPresentation } from "@/client/biomes/savanna/savanna-presentation";

describe("savannaPresentation", () => {
  it("defines valid scene fog and ground dimensions", () => {
    expect(savannaPresentation.scene.fog.near).toBeGreaterThan(0);
    expect(savannaPresentation.scene.fog.far).toBeGreaterThan(savannaPresentation.scene.fog.near);
    expect(savannaPresentation.ground.size).toBeGreaterThan(0);
  });

  it("defines valid concealment and refuge presentation dimensions", () => {
    expect(savannaPresentation.concealment.patchOpacity).toBeGreaterThanOrEqual(0);
    expect(savannaPresentation.concealment.patchOpacity).toBeLessThanOrEqual(1);
    expect(savannaPresentation.concealment.bladesPerZone).toBeGreaterThan(0);
    expect(savannaPresentation.refuge.ringRadius).toBeGreaterThan(savannaPresentation.refuge.ringTube);
    expect(savannaPresentation.refuge.beaconHeight).toBeGreaterThan(0);
    expect(savannaPresentation.refuge.beaconOpacity).toBeGreaterThanOrEqual(0);
    expect(savannaPresentation.refuge.beaconOpacity).toBeLessThanOrEqual(1);
  });
});
