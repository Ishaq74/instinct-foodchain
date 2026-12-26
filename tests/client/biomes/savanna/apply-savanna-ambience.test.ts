import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { applySavannaAmbience } from "@/client/biomes/savanna/apply-savanna-ambience";
import { createSavannaSky } from "@/client/biomes/savanna/create-savanna-sky";
import { savannaPresentation } from "@/client/biomes/savanna/savanna-presentation";

function createScene(): THREE.Scene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(savannaPresentation.scene.backgroundColor);
  scene.fog = new THREE.Fog(savannaPresentation.scene.fog.color, savannaPresentation.scene.fog.near, savannaPresentation.scene.fog.far);
  const hemisphere = new THREE.HemisphereLight(
    savannaPresentation.lighting.hemisphere.skyColor,
    savannaPresentation.lighting.hemisphere.groundColor,
    savannaPresentation.lighting.hemisphere.intensity,
  );
  hemisphere.name = "savanna-hemisphere-light";
  const sun = new THREE.DirectionalLight(savannaPresentation.lighting.sun.color, savannaPresentation.lighting.sun.intensity);
  sun.name = "savanna-sunlight";
  scene.add(hemisphere, sun, createSavannaSky(savannaPresentation));
  return scene;
}

function getHemisphereLight(scene: THREE.Scene): THREE.HemisphereLight {
  const light = scene.getObjectByName("savanna-hemisphere-light");
  if (!(light instanceof THREE.HemisphereLight)) throw new Error("Savanna hemisphere light is missing.");
  return light;
}

function getSunlight(scene: THREE.Scene): THREE.DirectionalLight {
  const light = scene.getObjectByName("savanna-sunlight");
  if (!(light instanceof THREE.DirectionalLight)) throw new Error("Savanna sunlight is missing.");
  return light;
}
describe("applySavannaAmbience", () => {
  it("restores the original daytime presentation without accumulating tints", () => {
    const scene = createScene();
    applySavannaAmbience(scene, savannaPresentation, "night");
    applySavannaAmbience(scene, savannaPresentation, "day");
    expect((scene.background as THREE.Color).getHex()).toBe(savannaPresentation.scene.backgroundColor);
    expect((scene.fog as THREE.Fog).color.getHex()).toBe(savannaPresentation.scene.fog.color);
    expect(getHemisphereLight(scene).intensity).toBe(savannaPresentation.lighting.hemisphere.intensity);
    expect(getSunlight(scene).intensity).toBe(savannaPresentation.lighting.sun.intensity);
  });

  it("applies the prototype dusk tint and light multipliers", () => {
    const scene = createScene();
    applySavannaAmbience(scene, savannaPresentation, "dusk");
    expect(getHemisphereLight(scene).intensity).toBeCloseTo(savannaPresentation.lighting.hemisphere.intensity * 0.75);
    expect(getSunlight(scene).intensity).toBeCloseTo(savannaPresentation.lighting.sun.intensity * 0.85);
    expect((scene.background as THREE.Color).getHex()).toBe(
      new THREE.Color(savannaPresentation.scene.backgroundColor).multiply(new THREE.Color(0xff9a66)).getHex(),
    );
  });

  it("applies the blue night tint and historical reduced fog and sky", () => {
    const scene = createScene();
    applySavannaAmbience(scene, savannaPresentation, "night");
    expect(getHemisphereLight(scene).intensity).toBeCloseTo(savannaPresentation.lighting.hemisphere.intensity * 0.4);
    expect(getSunlight(scene).intensity).toBeCloseTo(savannaPresentation.lighting.sun.intensity * 0.3);
    const expectedFog = new THREE.Color(savannaPresentation.scene.fog.color)
      .multiply(new THREE.Color(0x6d8ce0)).multiplyScalar(0.35);
    expect((scene.fog as THREE.Fog).color.getHex()).toBe(expectedFog.getHex());
    const sky = scene.getObjectByName("savanna-sky") as THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
    const expectedHorizon = new THREE.Color(savannaPresentation.scene.sky.horizonColor)
      .multiply(new THREE.Color(0x6d8ce0)).multiplyScalar(0.35);
    expect((sky.material.uniforms.horizonColor.value as THREE.Color).getHex()).toBe(expectedHorizon.getHex());
  });
});
