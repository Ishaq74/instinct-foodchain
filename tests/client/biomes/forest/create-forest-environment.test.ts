import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createForestEnvironment } from "@/client/biomes/forest/create-forest-environment";
import { forestPresentation } from "@/client/biomes/forest/forest-presentation";
import { forestPilotScenario } from "@/client/biomes/forest/forest-pilot";

describe("createForestEnvironment", () => {
  it("builds the forest floor, canopy, understory, fallen wood and refuge", () => {
    const scene = createForestEnvironment(
      forestPilotScenario,
      forestPresentation,
      () => 0.5,
    );

    expect(scene.name).toBe("forest-scene");
    expect(scene.getObjectByName("forest-sky")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("forest-ground")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("forest-tree-trunks")).toBeInstanceOf(THREE.InstancedMesh);
    expect(scene.getObjectByName("forest-tree-canopy-0")).toBeInstanceOf(THREE.InstancedMesh);
    expect(scene.getObjectByName("forest-fern-instances")).toBeInstanceOf(THREE.InstancedMesh);
    expect(scene.getObjectByName("forest-understory-0")).toBeInstanceOf(THREE.InstancedMesh);
    expect(scene.getObjectByName("forest-rock-instances")).toBeInstanceOf(THREE.InstancedMesh);
    expect(scene.getObjectByName("forest-fallen-logs")).toBeInstanceOf(THREE.InstancedMesh);
    expect(scene.getObjectByName("forest-refuge-ring")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("forest-refuge-beacon")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("forest-concealment")?.children).toHaveLength(4);

    const canopy = scene.getObjectByName("forest-tree-canopy-0") as THREE.InstancedMesh;
    expect((canopy.material as THREE.Material).customProgramCacheKey()).toContain(
      `instinct-biome-wind:${forestPresentation.wind.amplitude * 0.7}`,
    );
    const ferns = scene.getObjectByName("forest-fern-instances") as THREE.InstancedMesh;
    expect((ferns.material as THREE.Material).customProgramCacheKey()).toContain(
      `instinct-biome-wind:${forestPresentation.wind.amplitude * 1.2}`,
    );

    const trunks = scene.getObjectByName("forest-tree-trunks") as THREE.InstancedMesh;
    expect(trunks.count).toBe(forestPresentation.trees.count);
    expect(trunks.frustumCulled).toBe(false);

    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      for (const material of materials) material.dispose();
    });
  });

  it("rejects a scenario from another biome", () => {
    expect(() => createForestEnvironment()).not.toThrow();
    expect(() =>
      createForestEnvironment({
        ...forestPilotScenario,
        biome: "prairie",
      }),
    ).toThrow('The forest environment requires a "forest" scenario.');
  });
});
