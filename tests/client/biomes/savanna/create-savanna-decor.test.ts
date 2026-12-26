import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createSavannaDecor } from "@/client/biomes/savanna/create-savanna-decor";
import { savannaPresentation } from "@/client/biomes/savanna/savanna-presentation";
import { savannaPilotScenario } from "@/client/biomes/savanna/savanna-pilot";

describe("createSavannaDecor", () => {
  it("creates the historical savanna grass, tree and rock batches", () => {
    const decor = createSavannaDecor(savannaPresentation, () => 0.5);

    expect(decor.name).toBe("savanna-decor");
    const expected = [
      ["savanna-rock-instances", savannaPresentation.decor.rocks.count],
      ["savanna-grass-tuft-instances", savannaPresentation.decor.grassTufts.count],
      ["savanna-tree-trunks", savannaPresentation.decor.trees.count],
      ["savanna-tree-canopies", savannaPresentation.decor.trees.count],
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

  it("places tall grass inside cover patches and short grass in the open field", () => {
    const decor = createSavannaDecor(savannaPresentation, () => 0.5);
    const grass = decor.getObjectByName(
      "savanna-grass-tuft-instances",
    ) as THREE.InstancedMesh;
    const tallMatrix = new THREE.Matrix4();
    const shortMatrix = new THREE.Matrix4();
    const tallPosition = new THREE.Vector3();
    const shortPosition = new THREE.Vector3();
    const tallScale = new THREE.Vector3();
    const shortScale = new THREE.Vector3();
    const rotation = new THREE.Quaternion();
    const position = new THREE.Vector3();

    grass.getMatrixAt(0, tallMatrix);
    grass.getMatrixAt(savannaPresentation.decor.grassTufts.tallBladeCount, shortMatrix);
    tallMatrix.decompose(tallPosition, rotation, tallScale);
    shortMatrix.decompose(shortPosition, rotation, shortScale);

    const firstZone = savannaPilotScenario.concealmentZones[0];
    expect(Math.hypot(tallPosition.x - firstZone.x, tallPosition.z - firstZone.z))
      .toBeLessThan(firstZone.radius);
    expect(Math.hypot(shortPosition.x - firstZone.x, shortPosition.z - firstZone.z))
      .toBeGreaterThan(firstZone.radius);
    expect(tallScale.y).toBeGreaterThan(shortScale.y);
    expect(grass.count).toBe(9000);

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
