import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createPrairieEnvironment } from "@/client/biomes/prairie/create-prairie-environment";
import { prairiePresentation } from "@/client/biomes/prairie/prairie-presentation";
import { prairiePilotScenario } from "@/client/biomes/prairie/prairie-pilot";
import { randomizePilotScenario } from "@/client/biomes/pilot-scenario";

describe("createPrairieEnvironment", () => {
  it("builds the meadow ground, sky, plant layers, water and refuge", () => {
    const scene = createPrairieEnvironment(
      prairiePilotScenario,
      prairiePresentation,
      () => 0.5,
    );

    expect(scene.name).toBe("prairie-scene");
    expect(scene.getObjectByName("prairie-sky")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("prairie-ground")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("prairie-pond")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("prairie-refuge-ring")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("prairie-refuge-beacon")).toBeInstanceOf(THREE.Mesh);
    expect(scene.getObjectByName("prairie-concealment")?.children).toHaveLength(4);

    const grass = scene.getObjectByName("prairie-grass-instances") as THREE.InstancedMesh;
    expect((grass.material as THREE.Material).customProgramCacheKey()).toContain(
      `instinct-biome-wind:${prairiePresentation.wind.amplitude}`,
    );

    const expectedInstances: readonly (readonly [string, number])[] = [
      ["prairie-rock-instances", prairiePresentation.rocks.count],
      ["prairie-grass-instances", prairiePresentation.grass.count],
      ["prairie-tree-trunks", prairiePresentation.trees.count],
      ["prairie-tree-canopies", prairiePresentation.trees.count],
      ["prairie-hedgerow-instances", prairiePresentation.hedgerow.count],
      ["prairie-distant-hills", prairiePresentation.hills.count],
      ...prairiePresentation.flowers.colors.map(
        (_, index): readonly [string, number] => [
          `prairie-flowers-${index}`,
          prairiePresentation.flowers.countPerColor,
        ],
      ),
    ];

    for (const [name, count] of expectedInstances) {
      const instances = scene.getObjectByName(name);
      expect(instances).toBeInstanceOf(THREE.InstancedMesh);
      expect((instances as THREE.InstancedMesh).count).toBe(count);
      expect((instances as THREE.InstancedMesh).frustumCulled).toBe(false);
    }

    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      for (const material of materials) material.dispose();
    });
  });

  it("uses the same 30 historical cover patches for prairie grass and Core zones", () => {
    const scenario = randomizePilotScenario(prairiePilotScenario, () => 0.5);
    const scene = createPrairieEnvironment(
      scenario,
      prairiePresentation,
      () => 0.5,
    );
    const concealment = scene.getObjectByName("prairie-concealment");
    const grass = scene.getObjectByName("prairie-grass-instances") as THREE.InstancedMesh;
    const firstMatrix = new THREE.Matrix4();
    const firstPosition = new THREE.Vector3();

    expect(scenario.concealmentZones).toHaveLength(30);
    expect(concealment?.children).toHaveLength(30);
    grass.getMatrixAt(0, firstMatrix);
    firstPosition.setFromMatrixPosition(firstMatrix);
    const firstZone = scenario.concealmentZones[0];
    expect(Math.hypot(firstPosition.x - firstZone.x, firstPosition.z - firstZone.z))
      .toBeLessThan(firstZone.radius);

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
    expect(() => createPrairieEnvironment()).not.toThrow();
    expect(() =>
      createPrairieEnvironment({
        ...prairiePilotScenario,
        biome: "savanna",
      }),
    ).toThrow('The prairie environment requires a "prairie" scenario.');
  });
});
