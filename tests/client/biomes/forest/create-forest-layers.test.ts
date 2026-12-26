import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { forestPresentation } from "@/client/biomes/forest/forest-presentation";
import { createForestTrees } from "@/client/biomes/forest/create-forest-trees";
import { createForestUnderstory } from "@/client/biomes/forest/create-forest-understory";
import { createForestFloorDetails } from "@/client/biomes/forest/create-forest-floor-details";

describe("forest presentation layers", () => {
  it("creates the configured trees, understory, rocks and fallen logs", () => {
    const scenes = [new THREE.Scene(), new THREE.Scene(), new THREE.Scene()];
    createForestTrees(scenes[0], forestPresentation, () => 0.5, { value: 0 });
    createForestUnderstory(scenes[1], forestPresentation, () => 0.5, { value: 0 });
    createForestFloorDetails(scenes[2], forestPresentation, () => 0.5);
    expect((scenes[0].getObjectByName("forest-tree-trunks") as THREE.InstancedMesh).count).toBe(190);
    const canopies = scenes[0].children.filter((object) => object.name.startsWith("forest-tree-canopy-")) as THREE.InstancedMesh[];
    expect(canopies.reduce((sum, mesh) => sum + mesh.count, 0)).toBe(190);
    const shrubs = scenes[1].children.filter((object) => object.name.startsWith("forest-understory-")) as THREE.InstancedMesh[];
    expect(shrubs.reduce((sum, mesh) => sum + mesh.count, 0)).toBe(440);
    expect((scenes[1].getObjectByName("forest-fern-instances") as THREE.InstancedMesh).count).toBe(280);
    expect((scenes[2].getObjectByName("forest-rock-instances") as THREE.InstancedMesh).count).toBe(150);
    expect((scenes[2].getObjectByName("forest-fallen-logs") as THREE.InstancedMesh).count).toBe(28);
    for (const scene of scenes) scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      for (const material of (Array.isArray(object.material) ? object.material : [object.material])) material.dispose();
    });
  });
});
