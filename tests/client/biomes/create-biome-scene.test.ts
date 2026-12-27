import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { createBiomeScene } from "@/client/biomes/create-biome-scene";
import { desertScenario } from "@/client/biomes/desert/desert-scenario";
import { forestScenario } from "@/client/biomes/forest/forest-scenario";
import { prairieScenario } from "@/client/biomes/prairie/prairie-scenario";
import { savannaScenario } from "@/client/biomes/savanna/savanna-scenario";

const scenarios = [
  ["savanna", savannaScenario],
  ["prairie", prairieScenario],
  ["forest", forestScenario],
  ["desert", desertScenario],
] as const;

function disposeScene(scene: THREE.Scene): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh) && !(object instanceof THREE.Points)) return;
    geometries.add(object.geometry);
    const objectMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of objectMaterials) materials.add(material);
  });

  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
}

describe("createBiomeScene", () => {
  for (const [biome, scenario] of scenarios) {
    it(`assembles the ${biome} environment, scenario and atmosphere together`, () => {
      const result = createBiomeScene(biome, { value: 0 });

      try {
        expect(result.scene).toBeInstanceOf(THREE.Scene);
        expect(result.scenario).toBe(scenario);
        expect(result.atmosphere).toBeInstanceOf(THREE.Points);
        expect(result.atmosphere.name).toBe(`${biome}-atmosphere-particles`);
        expect(result.scene.children).toContain(result.atmosphere);
        expect(result.atmosphereParticleCount).toBe(result.atmosphereConfig.count);
        expect(result.atmosphere.geometry.getAttribute("position").count)
          .toBe(result.atmosphereConfig.count);
      } finally {
        disposeScene(result.scene);
      }
    });
  }

  it("uses the supplied scenario override for the selected biome", () => {
    const scenario = {
      ...savannaScenario,
      refuge: { ...savannaScenario.refuge, x: 12 },
    };
    const result = createBiomeScene("savanna", { value: 0 }, scenario);

    try {
      expect(result.scenario).toBe(scenario);
      expect(result.scene.getObjectByName("savanna-refuge-ring")?.position.x).toBe(12);
    } finally {
      disposeScene(result.scene);
    }
  });

  it("rejects a scenario belonging to a different biome", () => {
    expect(() => createBiomeScene("desert", { value: 0 }, savannaScenario))
      .toThrow('The desert environment requires a "desert" scenario.');
  });
});
