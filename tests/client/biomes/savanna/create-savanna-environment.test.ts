import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import { createSavannaEnvironment } from "@/client/biomes/savanna/create-savanna-environment";
import { createSavannaGround } from "@/client/biomes/savanna/create-savanna-ground";
import { savannaPresentation } from "@/client/biomes/savanna/savanna-presentation";
import { savannaPilotScenario } from "@/client/biomes/savanna/savanna-pilot";
import { randomizePilotScenario } from "@/client/biomes/pilot-scenario";

function getSoilTexture(
  ground: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>,
): THREE.DataTexture {
  const texture = ground.material.map;
  expect(texture).toBeInstanceOf(THREE.DataTexture);
  if (!(texture instanceof THREE.DataTexture)) {
    throw new Error("The savanna ground must use a DataTexture.");
  }
  return texture;
}

function getSoilTexturePixels(texture: THREE.DataTexture): ArrayLike<number> {
  const pixels = texture.image.data;
  if (pixels === null) {
    throw new Error("The savanna ground texture must contain pixel data.");
  }
  return pixels;
}

describe("createSavannaEnvironment", () => {
  let scene: THREE.Scene | undefined;

  afterEach(() => {
    scene?.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const material of materials) {
          if (material instanceof THREE.MeshStandardMaterial) {
            material.map?.dispose();
          }
          material.dispose();
        }
      }
    });
    scene = undefined;
  });

  it("builds the scene background, fog, lighting and ground from presentation data", () => {
    scene = createSavannaEnvironment();

    expect(scene.background).toBeInstanceOf(THREE.Color);
    expect(scene.fog).toBeInstanceOf(THREE.Fog);
    expect((scene.fog as THREE.Fog).near).toBe(savannaPresentation.scene.fog.near);
    expect((scene.fog as THREE.Fog).far).toBe(savannaPresentation.scene.fog.far);
    expect(scene.getObjectByName("savanna-hemisphere-light")).toBeInstanceOf(
      THREE.HemisphereLight,
    );
    expect(scene.getObjectByName("savanna-sunlight")).toBeInstanceOf(
      THREE.DirectionalLight,
    );

    const sky = scene.getObjectByName("savanna-sky") as THREE.Mesh<
      THREE.SphereGeometry,
      THREE.ShaderMaterial
    >;
    expect(sky).toBeInstanceOf(THREE.Mesh);
    expect(sky.material).toBeInstanceOf(THREE.ShaderMaterial);
    expect(sky.geometry.parameters.radius).toBe(
      savannaPresentation.scene.sky.radius,
    );
    expect(sky.material.uniforms.horizonColor.value.getHex()).toBe(
      savannaPresentation.scene.sky.horizonColor,
    );

    const ground = scene.getObjectByName("savanna-ground");
    expect(ground).toBeInstanceOf(THREE.Mesh);
    expect((ground as THREE.Mesh).geometry).toBeInstanceOf(THREE.PlaneGeometry);
    const groundMesh = ground as THREE.Mesh<
      THREE.PlaneGeometry,
      THREE.MeshStandardMaterial
    >;
    expect(groundMesh.geometry.parameters.widthSegments).toBe(
      savannaPresentation.ground.segments,
    );
    expect(groundMesh.geometry.getAttribute("color").count).toBe(
      (savannaPresentation.ground.segments + 1) ** 2,
    );
    expect(groundMesh.material.vertexColors).toBe(true);
    const groundTexture = getSoilTexture(groundMesh);
    expect(groundTexture.repeat.toArray()).toEqual([
      savannaPresentation.ground.textureRepeat,
      savannaPresentation.ground.textureRepeat,
    ]);
    expect(groundTexture.image.width).toBe(
      savannaPresentation.ground.textureResolution,
    );
    expect(groundMesh.receiveShadow).toBe(true);
  });

  it("builds concealment patches and grass for every scenario zone", () => {
    scene = createSavannaEnvironment();
    const concealment = scene.getObjectByName("savanna-concealment");

    expect(concealment).toBeInstanceOf(THREE.Group);
    expect(concealment?.children).toHaveLength(
      savannaPilotScenario.concealmentZones.length *
        (savannaPresentation.concealment.bladesPerZone + 1),
    );
    expect(concealment?.children.filter((child) =>
      child.name.startsWith("savanna-concealment-patch-"),
    )).toHaveLength(savannaPilotScenario.concealmentZones.length);
  });

  it("places the refuge ring and beacon at the scenario refuge coordinates", () => {
    scene = createSavannaEnvironment();
    const refuge = scene.getObjectByName("savanna-refuge");
    const ring = scene.getObjectByName("savanna-refuge-ring");
    const beacon = scene.getObjectByName("savanna-refuge-beacon");

    expect(refuge).toBeInstanceOf(THREE.Group);
    expect(ring?.position.x).toBe(savannaPilotScenario.refuge.x);
    expect(ring?.position.z).toBe(savannaPilotScenario.refuge.z);
    expect(beacon?.position.x).toBe(savannaPilotScenario.refuge.x);
    expect(beacon?.position.y).toBe(savannaPresentation.refuge.beaconHeight / 2);
    expect(beacon?.position.z).toBe(savannaPilotScenario.refuge.z);
  });

  it("rebuilds the 30 historical camouflage patches and grass from one scenario", () => {
    const scenario = randomizePilotScenario(savannaPilotScenario, () => 0.5);
    scene = createSavannaEnvironment(scenario);
    const concealment = scene.getObjectByName("savanna-concealment");
    const grass = scene.getObjectByName("savanna-grass-tuft-instances") as THREE.InstancedMesh;
    const firstMatrix = new THREE.Matrix4();
    const firstPosition = new THREE.Vector3();

    expect(scenario.concealmentZones).toHaveLength(30);
    expect(concealment?.children.filter((child) =>
      child.name.startsWith("savanna-concealment-patch-"),
    )).toHaveLength(30);
    expect(grass.count).toBe(9000);
    grass.getMatrixAt(0, firstMatrix);
    firstPosition.setFromMatrixPosition(firstMatrix);
    const firstZone = scenario.concealmentZones[0];
    expect(Math.hypot(firstPosition.x - firstZone.x, firstPosition.z - firstZone.z))
      .toBeLessThan(firstZone.radius);
  });

  it("rejects a scenario from another biome", () => {
    expect(() =>
      createSavannaEnvironment({
        ...savannaPilotScenario,
        biome: "prairie",
      }),
    ).toThrow('The savanna environment requires a "savanna" scenario.');
  });

  it("uses supplied scenario coordinates instead of hard-coded pilot positions", () => {
    const customScenario = {
      ...savannaPilotScenario,
      refuge: { x: 41, z: 62 },
      concealmentZones: [{ x: -7, z: 13, radius: 5 }],
    };
    scene = createSavannaEnvironment(customScenario);
    const refugeRing = scene.getObjectByName("savanna-refuge-ring");
    const patch = scene.getObjectByName("savanna-concealment-patch-0");

    expect(refugeRing?.position.toArray()).toEqual([41, 0.25, 62]);
    expect(patch?.position.toArray()).toEqual([-7, 0.025, 13]);
  });
});

describe("savanna presentation determinism", () => {
  it("creates identical soil texture pixels for the same presentation seed", () => {
    const first = createSavannaGround(savannaPresentation);
    const second = createSavannaGround(savannaPresentation);

    expect(Array.from(getSoilTexturePixels(getSoilTexture(first)))).toEqual(
      Array.from(getSoilTexturePixels(getSoilTexture(second))),
    );

    for (const ground of [first, second]) {
      ground.geometry.dispose();
      ground.material.map?.dispose();
      ground.material.dispose();
    }
  });
});
