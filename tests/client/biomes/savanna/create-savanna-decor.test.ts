import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createSavannaDecor } from "@/client/biomes/savanna/create-savanna-decor";
import { savannaPresentation } from "@/client/biomes/savanna/savanna-presentation";

describe("createSavannaDecor", () => {
  it("creates the historical savanna decoration as four instanced batches", () => {
    const decor = createSavannaDecor(savannaPresentation, () => 0.5);

    expect(decor.name).toBe("savanna-decor");
    const expected = [
      ["savanna-rock-instances", savannaPresentation.decor.rocks.count],
      ["savanna-grass-tuft-instances", savannaPresentation.decor.grassTufts.count],
      ["savanna-acacia-instances", savannaPresentation.decor.acacias.count],
      ["savanna-distant-rock-instances", savannaPresentation.decor.distantRocks.count],
    ] as const;

    for (const [name, count] of expected) {
      const mesh = decor.getObjectByName(name);
      expect(mesh).toBeInstanceOf(THREE.InstancedMesh);
      expect((mesh as THREE.InstancedMesh).count).toBe(count);
      expect((mesh as THREE.InstancedMesh).frustumCulled).toBe(false);
      expect((mesh as THREE.InstancedMesh).receiveShadow).toBe(true);
    }

    decor.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const material of materials) material.dispose();
      }
    });
  });


  it("binds the prototype wind motion to the instanced grass shader", () => {
    const windTime = { value: 0 };
    const decor = createSavannaDecor(
      savannaPresentation,
      () => 0.5,
      windTime,
    );
    const grass = decor.getObjectByName(
      "savanna-grass-tuft-instances",
    ) as THREE.InstancedMesh;
    const material = grass.material as THREE.MeshLambertMaterial;
    const shader = {
      uniforms: {},
      vertexShader: "#include <begin_vertex>",
      fragmentShader: "",
    } as unknown as THREE.WebGLProgramParametersWithUniforms;

    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);

    expect(shader.uniforms["uBiomeWindTime"]).toBe(windTime);
    expect(shader.vertexShader).toContain("uniform float uBiomeWindTime;");
    expect(shader.vertexShader).toContain("instanceMatrix[3][0] * 0.3");
    expect(shader.vertexShader).toContain("instanceMatrix[3][2] * 0.2");
    expect(shader.vertexShader).toContain("* windHeight * windHeight");

    windTime.value = 2.5;
    expect(shader.uniforms["uBiomeWindTime"].value).toBe(2.5);

    decor.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const item of materials) item.dispose();
      }
    });
  });

  it("groups grass blades into clumps using the injected random source", () => {
    let seed = 0;
    const decor = createSavannaDecor(savannaPresentation, () => {
      seed = (seed + 37) % 101;
      return seed / 101;
    });
    const grass = decor.getObjectByName(
      "savanna-grass-tuft-instances",
    ) as THREE.InstancedMesh;
    const first = new THREE.Matrix4();
    const ninth = new THREE.Matrix4();
    const nextClump = new THREE.Matrix4();
    const firstPosition = new THREE.Vector3();
    const ninthPosition = new THREE.Vector3();
    const nextPosition = new THREE.Vector3();

    grass.getMatrixAt(0, first);
    grass.getMatrixAt(8, ninth);
    grass.getMatrixAt(9, nextClump);
    firstPosition.setFromMatrixPosition(first);
    ninthPosition.setFromMatrixPosition(ninth);
    nextPosition.setFromMatrixPosition(nextClump);

    expect(firstPosition.x).toBe(ninthPosition.x);
    expect(firstPosition.z).toBe(ninthPosition.z);
    expect(nextPosition.toArray()).not.toEqual(firstPosition.toArray());

    decor.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const material of materials) material.dispose();
      }
    });
  });
});
