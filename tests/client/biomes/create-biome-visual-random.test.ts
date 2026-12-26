import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { createBiomeVisualRandom } from "@/client/biomes/create-biome-visual-random";
import { createSavannaEnvironment } from "@/client/biomes/savanna/create-savanna-environment";
import { createPrairieEnvironment } from "@/client/biomes/prairie/create-prairie-environment";
import { createForestEnvironment } from "@/client/biomes/forest/create-forest-environment";
import { createDesertEnvironment } from "@/client/biomes/desert/create-desert-environment";

describe("createBiomeVisualRandom", () => {
  it("repeats the same visual sequence for the same seed", () => {
    const first = createBiomeVisualRandom(0x12345678);
    const second = createBiomeVisualRandom(0x12345678);

    expect(Array.from({ length: 12 }, first)).toEqual(
      Array.from({ length: 12 }, second),
    );
  });

  it("uses independent sequences for different biome seeds", () => {
    const savanna = createBiomeVisualRandom(0x5a7a11a);
    const prairie = createBiomeVisualRandom(0x9a411e);

    expect(Array.from({ length: 8 }, savanna)).not.toEqual(
      Array.from({ length: 8 }, prairie),
    );
  });

  it("always returns values in the half-open unit interval", () => {
    const random = createBiomeVisualRandom(0xd35e47);

    for (let index = 0; index < 100; index += 1) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("does not consume gameplay Math.random while building any biome", () => {
    // Three.js uses Math.random only to generate Object3D UUIDs. Stub that
    // implementation so this assertion measures application randomness.
    let uuid = 0;
    const uuidSpy = vi.spyOn(THREE.MathUtils, "generateUUID").mockImplementation(() =>
      `00000000-0000-4000-8000-${String(uuid++).padStart(12, "0")}`,
    );
    const randomSpy = vi.spyOn(Math, "random");
    const scenes: THREE.Scene[] = [];

    try {
      scenes.push(
        createSavannaEnvironment(),
        createPrairieEnvironment(),
        createForestEnvironment(),
        createDesertEnvironment(),
      );
      expect(randomSpy).not.toHaveBeenCalled();
    } finally {
      randomSpy.mockRestore();
      uuidSpy.mockRestore();
      for (const scene of scenes) {
        scene.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          object.geometry.dispose();
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          for (const material of materials) material.dispose();
        });
      }
    }
  });
});
