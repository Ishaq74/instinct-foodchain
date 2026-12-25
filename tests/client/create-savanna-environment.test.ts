import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import { createSavannaEnvironment } from "@/client/biomes/create-savanna-environment";
import { savannaPresentation } from "@/client/biomes/savanna-presentation";
import { savannaPilotScenario } from "@/client/scenarios/savanna-pilot";

describe("createSavannaEnvironment", () => {
  let scene: THREE.Scene | undefined;

  afterEach(() => {
    scene?.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        for (const material of materials) material.dispose();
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

    const ground = scene.getObjectByName("savanna-ground");
    expect(ground).toBeInstanceOf(THREE.Mesh);
    expect((ground as THREE.Mesh).geometry).toBeInstanceOf(THREE.PlaneGeometry);
    expect((ground as THREE.Mesh).receiveShadow).toBe(true);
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
