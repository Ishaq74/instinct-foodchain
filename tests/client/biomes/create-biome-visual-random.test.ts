import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { createBiomeVisualRandom } from "@/client/biomes/create-biome-visual-random";
import { createSavannaEnvironment } from "@/client/biomes/savanna/create-savanna-environment";
import { createPrairieEnvironment } from "@/client/biomes/prairie/create-prairie-environment";
import { createForestEnvironment } from "@/client/biomes/forest/create-forest-environment";
import { createDesertEnvironment } from "@/client/biomes/desert/create-desert-environment";

const createScenes = [
  createSavannaEnvironment,
  createPrairieEnvironment,
  createForestEnvironment,
  createDesertEnvironment,
] as const;

function getVisualSnapshot(scene: THREE.Scene): unknown[] {
  const snapshot: unknown[] = [];
  scene.updateMatrixWorld(true);

  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;

    const geometryAttributes = Object.keys(object.geometry.attributes)
      .sort()
      .map((name) => {
        const attribute = object.geometry.getAttribute(name);
        const values = attribute instanceof THREE.InterleavedBufferAttribute
          ? attribute.data.array
          : attribute.array;
        return [name, Array.from(values)];
      });

    const materials = (Array.isArray(object.material)
      ? object.material
      : [object.material]
    ).map((material) => {
      const color = "color" in material && material.color instanceof THREE.Color
        ? material.color.getHex()
        : null;
      return { type: material.type, color };
    });

    snapshot.push({
      name: object.name,
      position: object.position.toArray(),
      quaternion: object.quaternion.toArray(),
      scale: object.scale.toArray(),
      geometryAttributes,
      instanceMatrix: object instanceof THREE.InstancedMesh
        ? Array.from(object.instanceMatrix.array)
        : null,
      materials,
    });
  });

  return snapshot;
}

function disposeScene(scene: THREE.Scene): void {
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of materials) material.dispose();
  });
}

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

  it("keeps all biome visuals independent from the global Math.random stream", () => {
    const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.1);

    try {
      for (const createScene of createScenes) {
        const firstScene = createScene();
        const firstSnapshot = getVisualSnapshot(firstScene);
        disposeScene(firstScene);

        randomSpy.mockReturnValue(0.9);
        const secondScene = createScene();
        const secondSnapshot = getVisualSnapshot(secondScene);
        disposeScene(secondScene);

        expect(secondSnapshot).toEqual(firstSnapshot);
        randomSpy.mockReturnValue(0.1);
      }
    } finally {
      randomSpy.mockRestore();
    }
  });
});
