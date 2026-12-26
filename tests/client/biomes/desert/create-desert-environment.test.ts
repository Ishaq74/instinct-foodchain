import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createDesertEnvironment } from "@/client/biomes/desert/create-desert-environment";
import { desertPresentation } from "@/client/biomes/desert/desert-presentation";
import { desertPilotScenario } from "@/client/biomes/desert/desert-pilot";

describe("createDesertEnvironment", () => {
  it("builds the dunes, rocks, scrub, cactus, concealment and refuge", () => {
    const scene = createDesertEnvironment(
      desertPilotScenario,
      desertPresentation,
      () => 0.5,
    );

    expect(scene.name).toBe("desert-scene");
    expect(scene.getObjectByName("desert-sky")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("desert-ground")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("desert-rock-instances")).toBeInstanceOf(THREE.InstancedMesh);
    expect(scene.getObjectByName("desert-scrub-0")).toBeInstanceOf(THREE.InstancedMesh);
    expect(scene.getObjectByName("desert-cactus-trunks")).toBeInstanceOf(THREE.InstancedMesh);
    expect(scene.getObjectByName("desert-concealment")?.children).toHaveLength(4);
    expect(scene.getObjectByName("desert-refuge-ring")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("desert-refuge-beacon")).toBeInstanceOf(THREE.Mesh);

    const scrub = scene.getObjectByName("desert-scrub-0") as THREE.InstancedMesh;
    expect((scrub.material as THREE.Material).customProgramCacheKey()).toContain(
      `instinct-biome-wind:${desertPresentation.wind.amplitude}`,
    );

    const rocks = scene.getObjectByName("desert-rock-instances") as THREE.InstancedMesh;
    expect(rocks.count).toBe(desertPresentation.rocks.count);
    expect(rocks.frustumCulled).toBe(false);

    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      for (const material of materials) material.dispose();
    });
  });

  it("uses a deterministic local visual random stream by default", () => {
    const firstScene = createDesertEnvironment();
    const secondScene = createDesertEnvironment();
    const firstRocks = firstScene.getObjectByName("desert-rock-instances") as THREE.InstancedMesh;
    const secondRocks = secondScene.getObjectByName("desert-rock-instances") as THREE.InstancedMesh;
    const firstTransform = new THREE.Matrix4();
    const secondTransform = new THREE.Matrix4();

    firstRocks.getMatrixAt(0, firstTransform);
    secondRocks.getMatrixAt(0, secondTransform);
    expect(firstTransform.elements).toEqual(secondTransform.elements);

    for (const scene of [firstScene, secondScene]) {
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const material of materials) material.dispose();
      });
    }
  });

  it("rejects a scenario from another biome", () => {
    expect(() => createDesertEnvironment()).not.toThrow();
    expect(() =>
      createDesertEnvironment({
        ...desertPilotScenario,
        biome: "forest",
      }),
    ).toThrow('The desert environment requires a "desert" scenario.');
  });
});
