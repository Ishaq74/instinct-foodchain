import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { savannaPresentation } from "@/client/biomes/savanna/savanna-presentation";
import { savannaPilotScenario } from "@/client/biomes/savanna/savanna-pilot";
import { createSavannaRocks } from "@/client/biomes/savanna/create-savanna-rocks";
import { createSavannaGrass } from "@/client/biomes/savanna/create-savanna-grass";
import { createSavannaTrees } from "@/client/biomes/savanna/create-savanna-trees";
import { createSavannaDistantRocks } from "@/client/biomes/savanna/create-savanna-distant-rocks";

describe("savanna presentation layers", () => {
  it("creates the configured grass, rocks, trees and distant landmarks", () => {
    const random = () => 0.5;
    const grass = createSavannaGrass(savannaPresentation, random, { value: 0 }, savannaPilotScenario.concealmentZones);
    const rocks = createSavannaRocks(savannaPresentation, random);
    const trees = createSavannaTrees(savannaPresentation, random);
    const distant = createSavannaDistantRocks(savannaPresentation, random);
    expect(grass.count).toBe(9000);
    expect(rocks.count).toBe(500);
    expect((trees.getObjectByName("savanna-tree-trunks") as THREE.InstancedMesh).count).toBe(45);
    expect((trees.getObjectByName("savanna-tree-canopies") as THREE.InstancedMesh).count).toBe(45);
    expect(distant.count).toBe(18);
    for (const root of [grass, rocks, trees, distant]) root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      for (const material of (Array.isArray(object.material) ? object.material : [object.material])) material.dispose();
    });
  });
});
