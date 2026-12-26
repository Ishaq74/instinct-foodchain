import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import { savannaPresentation } from "@/client/biomes/savanna/savanna-presentation";
import { prairiePresentation } from "@/client/biomes/prairie/prairie-presentation";
import { forestPresentation } from "@/client/biomes/forest/forest-presentation";
import { desertPresentation } from "@/client/biomes/desert/desert-presentation";
import {
  createBiomeAtmosphere,
  updateBiomeAtmosphere,
  type BiomeAtmosphereConfig,
} from "@/client/biomes/create-biome-atmosphere";

const config: BiomeAtmosphereConfig = {
  count: 12,
  color: 0xcceeff,
  size: 0.08,
  opacity: 0.4,
  horizontalRange: 10,
  height: 6,
  driftSpeed: 0.5,
  fallSpeed: 0.2,
};

describe("createBiomeAtmosphere", () => {
  let particles: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> | undefined;

  afterEach(() => {
    particles?.geometry.dispose();
    particles?.material.dispose();
    particles = undefined;
  });

  it.each(["savanna", "prairie", "forest", "desert"] as const)(
    "creates isolated %s particles from the supplied random source",
    (biome) => {
      particles = createBiomeAtmosphere(biome, config, () => 0.5);
      const positions = particles.geometry.getAttribute("position");
      expect(particles.name).toBe(`${biome}-atmosphere-particles`);
      expect(particles.frustumCulled).toBe(false);
      expect(positions.count).toBe(config.count);
      expect(positions.getX(0)).toBe(0);
      expect(positions.getY(0)).toBe(config.height / 2);
      expect(positions.getZ(0)).toBe(0);
      expect(particles.material.color.getHex()).toBe(config.color);
      expect(particles.material.depthWrite).toBe(false);
    },
  );

  it.each([
    ["savanna", savannaPresentation.atmosphere],
    ["prairie", prairiePresentation.atmosphere],
    ["forest", forestPresentation.atmosphere],
    ["desert", desertPresentation.atmosphere],
  ] as const)("uses the %s presentation particle count", (biome, atmosphere) => {
    particles = createBiomeAtmosphere(biome, atmosphere);
    expect(particles.geometry.getAttribute("position").count).toBe(atmosphere.count);
  });

  it("wraps particles to the bottom when the wind lifts them above the field", () => {
    const savannaConfig: BiomeAtmosphereConfig = {
      ...config,
      fallSpeed: 0.12,
      fallVariation: 0.15,
    };
    particles = createBiomeAtmosphere("savanna", savannaConfig, () => 0.5);
    (particles.geometry.getAttribute("position") as THREE.BufferAttribute).setY(
      0,
      savannaConfig.height - 0.01,
    );
    updateBiomeAtmosphere(particles, savannaConfig, 1, 900 * Math.PI / 2, { x: 0, z: 0 });
    expect(particles.geometry.getAttribute("position").getY(0)).toBe(0);
  });

  it("uses a stable visual random stream without touching gameplay randomness", () => {
    const first = createBiomeAtmosphere("forest", config);
    const second = createBiomeAtmosphere("forest", config);
    try {
      expect(Array.from(first.geometry.getAttribute("position").array)).toEqual(
        Array.from(second.geometry.getAttribute("position").array),
      );
    } finally {
      first.geometry.dispose();
      first.material.dispose();
      second.geometry.dispose();
      second.material.dispose();
    }
  });

  it("drifts, wraps, falls and follows the player", () => {
    particles = createBiomeAtmosphere("prairie", config, () => 0.99);
    const positions = particles.geometry.getAttribute("position");
    (positions as THREE.BufferAttribute).setY(0, 0.01);
    updateBiomeAtmosphere(particles, config, 1, 0, { x: 8, z: -4 });
    expect(positions.getX(0)).toBeCloseTo((0.99 * 2 - 1) * 10 + 0.5 - 20);
    expect(positions.getY(0)).toBe(config.height);
    expect(particles.position.toArray()).toEqual([8, 0, -4]);
    expect((positions as THREE.BufferAttribute).version).toBe(1);
  });
});
